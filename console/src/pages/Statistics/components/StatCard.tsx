import { Card } from "antd";
import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  color?: string;
}

export default function StatCard({ title, value, icon, color }: StatCardProps) {
  return (
    <Card size="small" className="stat-card">
      <div className="stat-card-content">
        {icon && (
          <div className="stat-card-icon" style={{ color }}>
            {icon}
          </div>
        )}
        <div className="stat-card-info">
          <div className="stat-card-title">{title}</div>
          <div className="stat-card-value" style={{ color }}>
            {value}
          </div>
        </div>
      </div>
    </Card>
  );
}
