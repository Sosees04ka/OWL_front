import { Card, Empty, List, Space, Tag, Typography } from 'antd';
import type { SearchPathResponse } from '../types';
import { JsonBlock } from './JsonBlock';

interface Props {
  data?: SearchPathResponse | null;
  loading?: boolean;
}

const formatEndpointValue = (value: SearchPathResponse['source']) => {
  if (!value) return 'не указано';
  if (typeof value === 'string') return value;

  const label = value.label || value.name || value.id;
  return typeof label === 'string' ? label : JSON.stringify(value);
};

export function SearchPathResult({ data, loading }: Props) {
  if (!data) {
    return <Card className="surface-card"><Empty description="Выбери две сущности, чтобы построить историю шагов" /></Card>;
  }

  const source = data.source ?? data.source_entity;
  const target = data.target ?? data.target_entity;

  return (
    <Card
      className="surface-card"
      title={data.found ? `Кратчайший путь: ${data.step_count}` : 'Путь не найден'}
      extra={<Tag color={data.found ? 'success' : 'default'}>{data.found ? 'found' : 'not found'}</Tag>}
      loading={loading}
    >
      <Space direction="vertical" size={16} style={{ width: '100%' }}>
        <div className="path-summary">
          <div>
            <Typography.Text type="secondary">Источник</Typography.Text>
            <Typography.Title level={5}>{formatEndpointValue(source)}</Typography.Title>
          </div>
          <div>
            <Typography.Text type="secondary">Цель</Typography.Text>
            <Typography.Title level={5}>{formatEndpointValue(target)}</Typography.Title>
          </div>
        </div>

        <List
          dataSource={data.pretty_steps}
          locale={{ emptyText: data.found ? 'Backend не вернул pretty_steps' : 'Связующая цепочка не найдена' }}
          renderItem={(step) => (
            <List.Item>
              <div className="path-step">{step}</div>
            </List.Item>
          )}
        />

        {data.steps?.length ? <JsonBlock value={data.steps} /> : null}
      </Space>
    </Card>
  );
}
