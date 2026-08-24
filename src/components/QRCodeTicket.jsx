import { QRCodeSVG } from 'qrcode.react';

export default function QRCodeTicket({ registrationId, eventId, studentId, size = 120 }) {
  const qrValue = JSON.stringify({
    regId: registrationId,
    eventId,
    studentId,
    portal: 'CampusHub',
  });

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="p-3 bg-white rounded-xl shadow-md border border-gray-100">
        <QRCodeSVG
          value={qrValue}
          size={size}
          bgColor="#ffffff"
          fgColor="#05091B"
          level="M"
          includeMargin={false}
        />
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 font-mono tracking-wide text-center">
        {registrationId}
      </p>
    </div>
  );
}
