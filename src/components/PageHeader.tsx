import { Card, Space, Tag } from 'antd';
import type { ReactNode } from 'react';

interface Props {
  title: string;
  subtitle: string;
  tags?: string[];
  extra?: ReactNode;
}

export function PageHeader({ title, subtitle, tags = [], extra }: Props) {
  return (
    <Card className="page-header-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div>
          <h1 className="page-header-title">{title}</h1>
          <p className="page-header-subtitle">{subtitle}</p>
          <Space wrap>
            {tags.map((tag) => (
              <Tag key={tag} color="blue">{tag}</Tag>
            ))}
          </Space>
        </div>
        {extra}
      </div>
    </Card>
  );
}
