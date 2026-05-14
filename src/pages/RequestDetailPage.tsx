import React, { useEffect, useState, useCallback } from 'react';
import {
  Typography,
  Spin,
  Button,
  Modal,
  Input,
  Descriptions,
  Tabs,
  Timeline,
  Tag,
  Space,
  message,
  Divider,
  Steps,
  Empty,
  Row,
  Col,
  Card,
  Badge,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  PlusOutlined,
  DownloadOutlined,
  SafetyCertificateOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  getRequestById,
  approveRequest,
  rejectRequest,
  markUnderReview,
  addNote,
  getRequestActions,
  getCinStatus,
} from '../services/requestService';
import { getDocumentsByRequest } from '../services/catalogService';
import { BASE_URL } from '../api/api';
import {
  Request,
  RequestAction,
  RequestStatus,
  PathStep,
  ActionType,
  DocumentType,
  UploadMethod,
  CinVerificationStatus,
  Document,
} from '../types';
import StatusBadge from '../components/StatusBadge';

const { Title, Text } = Typography;
const { TextArea } = Input;

const pathStepOrder: PathStep[] = [
  PathStep.IDENTIFICATION,
  PathStep.PERSONAL,
  PathStep.PROFESSIONAL,
  PathStep.FINANCIAL,
  PathStep.AGENCY,
  PathStep.DOCUMENTS,
  PathStep.OFFRE,
  PathStep.RECAP,
  PathStep.SUBMITTED,
];

const pathStepLabel: Record<PathStep, string> = {
  [PathStep.IDENTIFICATION]: 'Identification',
  [PathStep.PERSONAL]: 'Personnel',
  [PathStep.PROFESSIONAL]: 'Professionnel',
  [PathStep.FINANCIAL]: 'Financier',
  [PathStep.AGENCY]: 'Agence',
  [PathStep.DOCUMENTS]: 'Documents',
  [PathStep.OFFRE]: 'Offre',
  [PathStep.RECAP]: 'Récapitulatif',
  [PathStep.SUBMITTED]: 'Soumis',
};

const actionTypeLabel: Record<ActionType, string> = {
  [ActionType.CREATED]: 'Créée',
  [ActionType.SUBMITTED]: 'Soumise',
  [ActionType.UNDER_REVIEW]: 'Mise en examen',
  [ActionType.APPROVED]: 'Approuvée',
  [ActionType.REJECTED]: 'Rejetée',
  [ActionType.EMAIL_SENT]: 'Email envoyé',
  [ActionType.NOTE_ADDED]: 'Note ajoutée',
  [ActionType.STATUS_CHANGED]: 'Statut modifié',
};

const actionTypeDotColor: Record<ActionType, string> = {
  [ActionType.CREATED]: '#1a3a5c',
  [ActionType.SUBMITTED]: '#fa8c16',
  [ActionType.UNDER_REVIEW]: '#722ed1',
  [ActionType.APPROVED]: '#27ae60',
  [ActionType.REJECTED]: '#e74c3c',
  [ActionType.EMAIL_SENT]: '#2e86c1',
  [ActionType.NOTE_ADDED]: '#8c8c8c',
  [ActionType.STATUS_CHANGED]: '#1a3a5c',
};

const documentTypeLabel: Record<DocumentType, string> = {
  [DocumentType.RECTO]: 'Recto',
  [DocumentType.VERSO]: 'Verso',
  [DocumentType.OTHER]: 'Autre',
};

const uploadMethodLabel: Record<UploadMethod, string> = {
  [UploadMethod.DIRECT]: 'Direct',
  [UploadMethod.QR_CODE]: 'QR Code',
  [UploadMethod.EMAIL]: 'Email',
};

const RequestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [request, setRequest] = useState<Request | null>(null);
  const [actions, setActions] = useState<RequestAction[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [cinStatus, setCinStatus] = useState<CinVerificationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionsLoading, setActionsLoading] = useState(true);
  const [docsLoading, setDocsLoading] = useState(true);

  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [approveComment, setApproveComment] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const [noteText, setNoteText] = useState('');
  const [noteLoading, setNoteLoading] = useState(false);

  const fetchRequest = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await getRequestById(id);
      setRequest(data);
    } catch {
      message.error('Impossible de charger la demande');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchActions = useCallback(async () => {
    if (!id) return;
    setActionsLoading(true);
    try {
      const data = await getRequestActions(id);
      setActions(data);
    } catch {
      message.error("Impossible de charger l'historique");
    } finally {
      setActionsLoading(false);
    }
  }, [id]);

  const fetchDocuments = useCallback(async () => {
    if (!id) return;
    setDocsLoading(true);
    try {
      const data = await getDocumentsByRequest(id);
      setDocuments(data);
    } catch {
      // silently fall back to request.documents (set after fetchRequest resolves)
    } finally {
      setDocsLoading(false);
    }
  }, [id]);

  const fetchCinStatus = useCallback(async () => {
    if (!id) return;
    try {
      const data = await getCinStatus(id);
      setCinStatus(data);
    } catch {
      // CIN status not available for all requests — silently ignore
    }
  }, [id]);

  useEffect(() => {
    fetchRequest();
    fetchActions();
    fetchDocuments();
    fetchCinStatus();
  }, [fetchRequest, fetchActions, fetchDocuments, fetchCinStatus]);

  // Merge: prefer dedicated /documents endpoint; fall back to request.documents
  const effectiveDocs =
    documents.length > 0 ? documents : (request?.documents ?? []);

  const handleMarkUnderReview = async () => {
    if (!id) return;
    setActionLoading(true);
    try {
      await markUnderReview(id);
      message.success('Demande mise en examen avec succès');
      await fetchRequest();
      await fetchActions();
    } catch {
      message.error('Erreur lors de la mise en examen');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!id) return;
    setActionLoading(true);
    try {
      await approveRequest(id, approveComment || undefined);
      message.success('Demande approuvée avec succès');
      setApproveModalOpen(false);
      setApproveComment('');
      await fetchRequest();
      await fetchActions();
    } catch {
      message.error("Erreur lors de l'approbation");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      message.warning('Veuillez saisir un motif de rejet');
      return;
    }
    if (!id) return;
    setActionLoading(true);
    try {
      await rejectRequest(id, rejectReason.trim());
      message.success('Demande rejetée');
      setRejectModalOpen(false);
      setRejectReason('');
      await fetchRequest();
      await fetchActions();
    } catch {
      message.error('Erreur lors du rejet');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) {
      message.warning('Veuillez saisir une note');
      return;
    }
    if (!id) return;
    setNoteLoading(true);
    try {
      await addNote(id, noteText.trim());
      message.success('Note ajoutée avec succès');
      setNoteText('');
      await fetchActions();
    } catch {
      message.error("Erreur lors de l'ajout de la note");
    } finally {
      setNoteLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!request) {
    return <Empty description="Demande introuvable" />;
  }

  const currentStepIndex = pathStepOrder.indexOf(request.pathStep);
  const pi = request.personalInformation;
  const prof = request.professionalInformation;
  const fin = request.financialInformation;

  const tabItems = [
    {
      key: '1',
      label: 'Informations personnelles',
      children: pi ? (
        <>
          {cinStatus !== null && (
            <div
              style={{
                marginBottom: 16,
                padding: '10px 16px',
                borderRadius: 8,
                background: cinStatus.verified ? '#f6ffed' : '#fff7e6',
                border: `1px solid ${cinStatus.verified ? '#b7eb8f' : '#ffd591'}`,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              {cinStatus.verified ? (
                <SafetyCertificateOutlined style={{ color: '#27ae60', fontSize: 18 }} />
              ) : (
                <WarningOutlined style={{ color: '#fa8c16', fontSize: 18 }} />
              )}
              <div>
                <Text strong style={{ color: cinStatus.verified ? '#27ae60' : '#fa8c16' }}>
                  {cinStatus.verified ? 'CIN vérifiée' : 'CIN non vérifiée'}
                </Text>
                {cinStatus.verified && cinStatus.verificationDate && (
                  <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>
                    le {dayjs(cinStatus.verificationDate).format('DD/MM/YYYY HH:mm')}
                  </Text>
                )}
              </div>
            </div>
          )}
          <Descriptions bordered column={{ xs: 1, sm: 2 }} size="small">
            <Descriptions.Item label="Nom">{pi.nom}</Descriptions.Item>
            <Descriptions.Item label="Prénom">{pi.prenom}</Descriptions.Item>
            <Descriptions.Item label="CIN">{pi.cin}</Descriptions.Item>
            <Descriptions.Item label="Date de naissance">
              {dayjs(pi.dateBirth).format('DD/MM/YYYY')}
            </Descriptions.Item>
            <Descriptions.Item label="Téléphone">{pi.numTel}</Descriptions.Item>
            <Descriptions.Item label="Sexe">{pi.sexe}</Descriptions.Item>
            <Descriptions.Item label="Adresse" span={2}>{pi.adresse}</Descriptions.Item>
            <Descriptions.Item label="Ville">{pi.ville}</Descriptions.Item>
            <Descriptions.Item label="Code postal">{pi.codePostal}</Descriptions.Item>
            <Descriptions.Item label="Situation familiale">
              {pi.familySituation?.libelle ?? '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Nombre d'enfants">
              {pi.nombreEnfants !== undefined ? pi.nombreEnfants : '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Américanité">
              {pi.americanite ? 'Oui' : 'Non'}
            </Descriptions.Item>
            <Descriptions.Item label="Résident">
              {!pi.americanite ? 'Oui' : 'Non'}
            </Descriptions.Item>
          </Descriptions>
        </>
      ) : (
        <Empty description="Aucune information personnelle" />
      ),
    },
    {
      key: '2',
      label: 'Informations professionnelles',
      children: prof ? (
        <Descriptions bordered column={{ xs: 1, sm: 2 }} size="small">
          <Descriptions.Item label="Professionnel">
            {prof.isProfessional ? 'Oui' : 'Non'}
          </Descriptions.Item>
          {prof.isProfessional && (
            <>
              <Descriptions.Item label="Activité">{prof.activite ?? '—'}</Descriptions.Item>
              <Descriptions.Item label="Secteur">{prof.secteur ?? '—'}</Descriptions.Item>
              <Descriptions.Item label="Employeur">{prof.employeur ?? '—'}</Descriptions.Item>
              <Descriptions.Item label="Adresse employeur" span={2}>
                {prof.adresseEmployeur ?? '—'}
              </Descriptions.Item>
            </>
          )}
        </Descriptions>
      ) : (
        <Empty description="Aucune information professionnelle" />
      ),
    },
    {
      key: '3',
      label: 'Informations financières',
      children: fin ? (
        <Descriptions bordered column={1} size="small">
          <Descriptions.Item label="Salaire">
            {fin.salaire.toLocaleString('fr-TN')} TND
          </Descriptions.Item>
          <Descriptions.Item label="Autre revenu">
            {fin.autreRevenu.toLocaleString('fr-TN')} TND
          </Descriptions.Item>
          <Descriptions.Item label="Total revenus">
            <Text strong style={{ color: '#1a3a5c' }}>
              {(fin.salaire + fin.autreRevenu).toLocaleString('fr-TN')} TND
            </Text>
          </Descriptions.Item>
        </Descriptions>
      ) : (
        <Empty description="Aucune information financière" />
      ),
    },
    {
      key: '4',
      label: 'Compte et agence',
      children: (
        <Descriptions bordered column={{ xs: 1, sm: 2 }} size="small">
          <Descriptions.Item label="Type de compte">
            {request.accountType?.libelle ?? '—'}
          </Descriptions.Item>
          <Descriptions.Item label="Nature de compte">
            {request.accountNature?.libelle ?? '—'}
          </Descriptions.Item>
          {request.offre && (
            <>
              <Descriptions.Item label="Pack bancaire">
                {request.offre.libelle}
              </Descriptions.Item>
              <Descriptions.Item label="Prix du pack">
                {request.offre.price.toLocaleString('fr-TN')} TND
              </Descriptions.Item>
              <Descriptions.Item label="Code offre">
                {request.offre.codeOffre}
              </Descriptions.Item>
              <Descriptions.Item label="Type de pack">
                {request.offre.packType}
              </Descriptions.Item>
            </>
          )}
          {request.agency && (
            <>
              <Descriptions.Item label="Agence">
                {request.agency.name}
              </Descriptions.Item>
              <Descriptions.Item label="Code agence">
                {request.agency.code}
              </Descriptions.Item>
              <Descriptions.Item label="Ville agence">
                {request.agency.city}
              </Descriptions.Item>
              <Descriptions.Item label="Adresse agence" span={2}>
                {request.agency.address}
              </Descriptions.Item>
            </>
          )}
        </Descriptions>
      ),
    },
    {
      key: '5',
      label: `Documents (${effectiveDocs.length})`,
      children: docsLoading ? (
        <div style={{ textAlign: 'center', padding: 32 }}>
          <Spin />
        </div>
      ) : effectiveDocs.length > 0 ? (
        <Row gutter={[12, 12]}>
          {effectiveDocs.map((doc) => (
            <Col xs={24} sm={12} md={8} key={doc.id}>
              <Card
                size="small"
                style={{ borderRadius: 8, border: '1px solid #e8e8e8' }}
                bodyStyle={{ padding: 14 }}
              >
                <div style={{ marginBottom: 6 }}>
                  <Text strong ellipsis style={{ display: 'block', fontSize: 13 }}>
                    {doc.fileName}
                  </Text>
                </div>
                <Space wrap size={4} style={{ marginBottom: 6 }}>
                  <Tag color="blue">{documentTypeLabel[doc.documentType]}</Tag>
                  <Tag color="geekblue">{uploadMethodLabel[doc.uploadMethod]}</Tag>
                </Space>
                <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 8 }}>
                  {dayjs(doc.uploadedAt).format('DD/MM/YYYY HH:mm')}
                </div>
                <Button
                  size="small"
                  icon={<DownloadOutlined />}
                  style={{ borderRadius: 6 }}
                  href={`${BASE_URL}/documents/${doc.storageKey}`}
                  target="_blank"
                >
                  Télécharger
                </Button>
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <Empty description="Aucun document uploadé" />
      ),
    },
  ];

  return (
    <div>
      {/* SECTION 1 — Header */}
      <div style={{ marginBottom: 24 }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/requests')}
          style={{ marginBottom: 16 }}
        >
          Retour aux demandes
        </Button>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <Title level={3} style={{ color: '#1a3a5c', margin: 0 }}>
              Dossier client — {request.email}
            </Title>
            <Space style={{ marginTop: 8 }} wrap>
              <StatusBadge status={request.status} />
              {cinStatus !== null && (
                <Badge
                  status={cinStatus.verified ? 'success' : 'warning'}
                  text={
                    <Text style={{ fontSize: 12, color: cinStatus.verified ? '#27ae60' : '#fa8c16' }}>
                      CIN {cinStatus.verified ? 'vérifiée' : 'non vérifiée'}
                    </Text>
                  }
                />
              )}
              {request.submittedAt && (
                <Text type="secondary" style={{ fontSize: 13 }}>
                  Soumis le {dayjs(request.submittedAt).format('DD/MM/YYYY HH:mm')}
                </Text>
              )}
            </Space>
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <Text style={{ color: '#595959', display: 'block', marginBottom: 8, fontSize: 13 }}>
            Progression du dossier
          </Text>
          <Steps
            current={currentStepIndex}
            size="small"
            items={pathStepOrder.map((step) => ({ title: pathStepLabel[step] }))}
            style={{ overflowX: 'auto' }}
          />
        </div>
      </div>

      {/* SECTION 2 — Action buttons */}
      <div
        style={{
          background: '#fff',
          borderRadius: 10,
          padding: '16px 20px',
          marginBottom: 24,
          boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <Text strong style={{ color: '#1a3a5c', marginRight: 8 }}>
          Actions :
        </Text>

        {request.status === RequestStatus.SUBMITTED && (
          <Button
            icon={<EyeOutlined />}
            loading={actionLoading}
            onClick={handleMarkUnderReview}
            style={{
              background: '#722ed1',
              borderColor: '#722ed1',
              color: '#fff',
              borderRadius: 8,
            }}
          >
            Mettre en examen
          </Button>
        )}

        {request.status === RequestStatus.UNDER_REVIEW && (
          <>
            <Button
              icon={<CheckOutlined />}
              onClick={() => setApproveModalOpen(true)}
              style={{
                background: '#27ae60',
                borderColor: '#27ae60',
                color: '#fff',
                borderRadius: 8,
              }}
            >
              Approuver
            </Button>
            <Button
              icon={<CloseOutlined />}
              onClick={() => setRejectModalOpen(true)}
              style={{
                background: '#e74c3c',
                borderColor: '#e74c3c',
                color: '#fff',
                borderRadius: 8,
              }}
            >
              Rejeter
            </Button>
          </>
        )}

        {request.status !== RequestStatus.SUBMITTED &&
          request.status !== RequestStatus.UNDER_REVIEW && (
            <Text type="secondary" style={{ fontSize: 13 }}>
              Aucune action disponible pour ce statut
            </Text>
          )}
      </div>

      {/* SECTION 3 — Client information tabs */}
      <div
        style={{
          background: '#fff',
          borderRadius: 10,
          padding: '0 4px',
          marginBottom: 24,
          boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
        }}
      >
        <Tabs
          defaultActiveKey="1"
          items={tabItems}
          style={{ padding: '4px 20px 20px' }}
          tabBarStyle={{ marginBottom: 16 }}
        />
      </div>

      {/* SECTION 4 — Internal note */}
      <div
        style={{
          background: '#fff',
          borderRadius: 10,
          padding: '20px 24px',
          marginBottom: 24,
          boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
        }}
      >
        <Text strong style={{ color: '#1a3a5c', fontSize: 15, display: 'block', marginBottom: 12 }}>
          Ajouter une note interne
        </Text>
        <TextArea
          rows={3}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Saisissez votre note ici..."
          style={{ borderRadius: 8, marginBottom: 12 }}
        />
        <Button
          icon={<PlusOutlined />}
          loading={noteLoading}
          onClick={handleAddNote}
          style={{
            background: '#1a3a5c',
            borderColor: '#1a3a5c',
            color: '#fff',
            borderRadius: 8,
          }}
        >
          Ajouter la note
        </Button>
      </div>

      {/* SECTION 5 — Action history */}
      <div
        style={{
          background: '#fff',
          borderRadius: 10,
          padding: '20px 24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
        }}
      >
        <Text strong style={{ color: '#1a3a5c', fontSize: 15, display: 'block', marginBottom: 20 }}>
          Historique des actions
        </Text>

        {actionsLoading ? (
          <div style={{ textAlign: 'center', padding: 24 }}>
            <Spin />
          </div>
        ) : actions.length === 0 ? (
          <Empty description="Aucune action enregistrée" />
        ) : (
          <Timeline
            items={actions.map((action) => ({
              color: actionTypeDotColor[action.actionType] ?? '#1a3a5c',
              children: (
                <div>
                  <Space wrap>
                    <Text strong>{actionTypeLabel[action.actionType] ?? action.actionType}</Text>
                    {action.adminUser && (
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        par {action.adminUser.firstName} {action.adminUser.lastName}
                      </Text>
                    )}
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {dayjs(action.actionDate).format('DD/MM/YYYY HH:mm')}
                    </Text>
                  </Space>
                  {action.comment && (
                    <div
                      style={{
                        marginTop: 4,
                        padding: '6px 10px',
                        background: '#f5f5f5',
                        borderRadius: 6,
                        fontSize: 13,
                        color: '#595959',
                      }}
                    >
                      {action.comment}
                    </div>
                  )}
                  {action.details && (
                    <div style={{ marginTop: 4, fontSize: 12, color: '#8c8c8c' }}>
                      {action.details}
                    </div>
                  )}
                </div>
              ),
            }))}
          />
        )}
      </div>

      {/* Approve Modal */}
      <Modal
        title={
          <span style={{ color: '#27ae60', fontWeight: 700 }}>
            Approuver la demande
          </span>
        }
        open={approveModalOpen}
        onCancel={() => {
          setApproveModalOpen(false);
          setApproveComment('');
        }}
        onOk={handleApprove}
        confirmLoading={actionLoading}
        okText="Confirmer l'approbation"
        cancelText="Annuler"
        okButtonProps={{
          style: { background: '#27ae60', borderColor: '#27ae60', borderRadius: 8 },
        }}
      >
        <Divider />
        <Text style={{ display: 'block', marginBottom: 12 }}>
          Commentaire (facultatif) :
        </Text>
        <TextArea
          rows={4}
          value={approveComment}
          onChange={(e) => setApproveComment(e.target.value)}
          placeholder="Ajoutez un commentaire pour le client ou les équipes internes..."
          style={{ borderRadius: 8 }}
        />
      </Modal>

      {/* Reject Modal */}
      <Modal
        title={
          <span style={{ color: '#e74c3c', fontWeight: 700 }}>
            Rejeter la demande
          </span>
        }
        open={rejectModalOpen}
        onCancel={() => {
          setRejectModalOpen(false);
          setRejectReason('');
        }}
        onOk={handleReject}
        confirmLoading={actionLoading}
        okText="Confirmer le rejet"
        cancelText="Annuler"
        okButtonProps={{
          style: { background: '#e74c3c', borderColor: '#e74c3c', borderRadius: 8 },
          danger: true,
        }}
      >
        <Divider />
        <Text style={{ display: 'block', marginBottom: 12 }}>
          Motif de rejet <Text type="danger">*</Text> :
        </Text>
        <TextArea
          rows={4}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Expliquez le motif du rejet de cette demande..."
          style={{ borderRadius: 8 }}
        />
      </Modal>
    </div>
  );
};

export default RequestDetailPage;
