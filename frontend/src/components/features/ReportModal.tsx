import React, { useState } from 'react';
import { Modal, Button, Select, Textarea } from '../ui';
import { api } from '../../services/api';
import { useToast } from '../ui/Toast';
import { ReportItem } from '../../types';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'request' | 'user';
  targetId: string;
  targetLabel?: string;
}

export function ReportModal({ isOpen, onClose, targetType, targetId, targetLabel }: ReportModalProps) {
  const { toast } = useToast();
  const [reason, setReason] = useState<ReportItem['reason']>('fake');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.submitReport({ targetType, targetId, reason, description });
      if (res.success) {
        toast({
          type: 'success',
          title: 'Report Submitted',
          message: 'Administrators have been notified to review this entry.',
        });
        setDescription('');
        onClose();
      } else {
        toast({
          type: 'error',
          title: 'Could Not Submit Report',
          message: res.error || 'Please sign in first to report misuse.',
        });
      }
    } catch {
      toast({
        type: 'error',
        title: 'Error',
        message: 'Failed to submit report.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report Misuse or Suspicious Activity"
      description={targetLabel ? `Reporting: ${targetLabel}` : undefined}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Reason"
          value={reason}
          onChange={(e) => setReason(e.target.value as ReportItem['reason'])}
          options={[
            { value: 'fake', label: 'Fake or misleading entry' },
            { value: 'duplicate', label: 'Duplicate request' },
            { value: 'abusive', label: 'Abusive or inappropriate behavior' },
            { value: 'spam', label: 'Spam / solicitation' },
            { value: 'incorrect-info', label: 'Incorrect contact or hospital details' },
            { value: 'other', label: 'Other' },
          ]}
        />
        <Textarea
          label="Details (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe why this should be reviewed by an administrator..."
          rows={3}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" isLoading={isSubmitting}>
            Submit Report
          </Button>
        </div>
      </form>
    </Modal>
  );
}
