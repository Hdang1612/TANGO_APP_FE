import { StudyMessage } from '@/components/StudyStates';

export default function OfflinePage() {
  return (
    <StudyMessage
      title="Trang này chưa được lưu để xem khi mất mạng"
      href="/"
      action="Về trang chủ"
    />
  );
}
