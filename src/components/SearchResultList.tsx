import { Card, Empty, List, Space, Tag, Typography } from 'antd';
import type { SearchResponse } from '../types';
import { JsonBlock } from './JsonBlock';

interface Props {
  data?: SearchResponse | null;
  loading?: boolean;
}

export function SearchResultList({ data, loading }: Props) {
  if (!data) {
    return <Card className="surface-card"><Empty description="Запусти поиск, чтобы увидеть результаты" /></Card>;
  }

  return (
    <Card
      className="surface-card"
      title={`Результаты: ${data.count}`}
      extra={<Tag color="processing">{data.strategy}</Tag>}
      loading={loading}
    >
      <List
        dataSource={data.results}
        locale={{ emptyText: 'Ничего не найдено' }}
        renderItem={(item) => (
          <List.Item>
            <Card style={{ width: '100%' }}>
              <Space direction="vertical" size={8} style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <div>
                    <Typography.Title level={4} style={{ margin: 0 }}>{item.label}</Typography.Title>
                    <Typography.Text type="secondary">{item.id}</Typography.Text>
                  </div>
                  <Tag color="blue">score: {item.score}</Tag>
                </div>
                {item.description ? <Typography.Paragraph style={{ marginBottom: 0 }}>{item.description}</Typography.Paragraph> : null}
                <div className="entity-meta">
                  {item.entity_classes.map((value) => (
                    <Tag key={value}>{value}</Tag>
                  ))}
                </div>
                <div className="result-reasons">
                  {item.reasons.map((reason) => (
                    <Tag color="cyan" key={reason}>{reason}</Tag>
                  ))}
                </div>
                {Object.keys(item.extra || {}).length ? <JsonBlock value={item.extra} /> : null}
              </Space>
            </Card>
          </List.Item>
        )}
      />
    </Card>
  );
}
