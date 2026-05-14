import React, { useEffect, useState, useCallback } from 'react';
import {
  Table,
  Input,
  Select,
  Button,
  Typography,
  Space,
  Empty,
  message,
} from 'antd';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';
import { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { getAllRequests, searchRequests } from '../services/requestService';
import { Request, RequestStatus } from '../types';
import StatusBadge from '../components/StatusBadge';

const { Title } = Typography;
const { Option } = Select;

const statusOptions: { value: RequestStatus; label: string }[] = [
  { value: RequestStatus.PENDING, label: 'En attente' },
  { value: RequestStatus.EMAIL_VERIFIED, label: 'Email vérifié' },
  { value: RequestStatus.IN_PROGRESS, label: 'En cours' },
  { value: RequestStatus.SUBMITTED, label: 'Soumise' },
  { value: RequestStatus.UNDER_REVIEW, label: 'En examen' },
  { value: RequestStatus.APPROVED, label: 'Approuvée' },
  { value: RequestStatus.REJECTED, label: 'Rejetée' },
  { value: RequestStatus.CANCELLED, label: 'Annulée' },
];

const RequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<RequestStatus | undefined>(undefined);
  const navigate = useNavigate();

  const fetchRequests = useCallback(async (status?: RequestStatus) => {
    setLoading(true);
    try {
      const data = await getAllRequests(status);
      setRequests(data);
    } catch {
      message.error('Impossible de charger les demandes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      fetchRequests(selectedStatus);
      return;
    }
    setLoading(true);
    try {
      const data = await searchRequests(searchKeyword.trim());
      setRequests(data);
    } catch {
      message.error('Erreur lors de la recherche');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (value: RequestStatus | undefined) => {
    setSelectedStatus(value);
    setSearchKeyword('');
    fetchRequests(value);
  };

  const columns: ColumnsType<Request> = [
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true,
      width: 200,
    },
    {
      title: 'Nom / Prénom',
      key: 'fullName',
      render: (_, record) =>
        record.personalInformation
          ? `${record.personalInformation.nom} ${record.personalInformation.prenom}`
          : '—',
      width: 180,
    },
    {
      title: 'Type de compte',
      key: 'accountType',
      render: (_, record) => record.accountType?.libelle ?? '—',
      width: 150,
    },
    {
      title: 'Agence',
      key: 'agency',
      render: (_, record) => record.agency?.name ?? '—',
      width: 150,
    },
    {
      title: 'Statut',
      key: 'status',
      render: (_, record) => <StatusBadge status={record.status} />,
      width: 130,
    },
    {
      title: 'Date de soumission',
      key: 'submittedAt',
      render: (_, record) =>
        record.submittedAt
          ? dayjs(record.submittedAt).format('DD/MM/YYYY HH:mm')
          : '—',
      width: 170,
    },
    {
      title: 'Action',
      key: 'action',
      width: 90,
      render: (_, record) => (
        <Button
          icon={<EyeOutlined />}
          size="small"
          style={{
            background: '#1a3a5c',
            borderColor: '#1a3a5c',
            color: '#fff',
            borderRadius: 6,
          }}
          onClick={() => navigate(`/requests/${record.id}`)}
        >
          Voir
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Title level={3} style={{ color: '#1a3a5c', marginBottom: 24 }}>
        Gestion des demandes
      </Title>

      <div
        style={{
          background: '#fff',
          borderRadius: 10,
          padding: '20px 24px',
          marginBottom: 16,
          boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <Input
          placeholder="Rechercher par email, nom ou CIN..."
          prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          onPressEnter={handleSearch}
          style={{ width: 320, borderRadius: 8 }}
          allowClear
          onClear={() => fetchRequests(selectedStatus)}
        />
        <Button
          type="primary"
          onClick={handleSearch}
          style={{ background: '#1a3a5c', borderColor: '#1a3a5c', borderRadius: 8 }}
        >
          Rechercher
        </Button>
        <Select
          placeholder="Tous les statuts"
          allowClear
          style={{ width: 200 }}
          value={selectedStatus}
          onChange={(val) => handleStatusChange(val as RequestStatus | undefined)}
          onClear={() => handleStatusChange(undefined)}
        >
          {statusOptions.map((opt) => (
            <Option key={opt.value} value={opt.value}>
              {opt.label}
            </Option>
          ))}
        </Select>
      </div>

      <div
        style={{
          background: '#fff',
          borderRadius: 10,
          boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
          overflow: 'hidden',
        }}
      >
        <Table<Request>
          columns={columns}
          dataSource={requests}
          rowKey="id"
          loading={loading}
          locale={{ emptyText: <Empty description="Aucune demande trouvée" /> }}
          pagination={{
            pageSize: 15,
            showSizeChanger: false,
            showTotal: (total) => `${total} demande(s)`,
          }}
          scroll={{ x: 1000 }}
        />
      </div>
    </div>
  );
};

export default RequestsPage;
