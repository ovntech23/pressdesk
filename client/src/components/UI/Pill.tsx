import React from 'react';

interface PillProps {
  status: string;
}

export const Pill: React.FC<PillProps> = ({ status }) => {
  const map: Record<string, string> = {
    "New": "slate", "Awaiting Design": "slate", "Design in Progress": "amber",
    "Awaiting Approval": "amber", "Approved": "blue", "Printing": "blue",
    "Cutting": "blue", "Finishing": "amber", "Ready for Pickup": "teal",
    "Delivered": "teal", "Delayed": "coral",
    "Draft": "slate", "Sent": "amber", "Converted": "teal",
    "Running": "teal", "Idle": "slate", "Fault": "coral", "Maintenance": "amber",
    "Pending": "slate", "Ready": "amber", "Dispatched": "blue",
    "High": "coral", "Medium": "amber", "Low": "slate",
    "Corporate": "blue", "Government": "blue", "SME": "slate", "Event": "amber", "Sports Club": "teal",
  };
  
  const cls = map[status] || "slate";
  
  return (
    <span className={`pill pill-${cls}`}>
      {status}
    </span>
  );
};
