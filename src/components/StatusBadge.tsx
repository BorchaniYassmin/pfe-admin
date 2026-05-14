import React from 'react';
import { Tag } from 'antd';
import { RequestStatus } from '../types';

interface StatusBadgeProps {
  status: RequestStatus;
}

const statusConfig: Record<RequestStatus, { color: string; label: string }> = {
  [RequestStatus.PENDING]: { color: 'default', label: 'En attente' },
  [RequestStatus.EMAIL_VERIFIED]: { color: 'blue', label: 'Email vérifié' },
  [RequestStatus.IN_PROGRESS]: { color: 'cyan', label: 'En cours' },
  [RequestStatus.SUBMITTED]: { color: 'orange', label: 'Soumise' },
  [RequestStatus.UNDER_REVIEW]: { color: 'purple', label: 'En examen' },
  [RequestStatus.APPROVED]: { color: 'green', label: 'Approuvée' },
  [RequestStatus.REJECTED]: { color: 'red', label: 'Rejetée' },
  [RequestStatus.CANCELLED]: { color: 'volcano', label: 'Annulée' },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const config = statusConfig[status] ?? { color: 'default', label: status };
  return <Tag color={config.color}>{config.label}</Tag>;
};

export default StatusBadge;
