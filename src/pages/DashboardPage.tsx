import { ReloadOutlined, ApiOutlined, NodeIndexOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Col, List, Row, Space, Tag, Typography } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { api, BASE_URL } from '../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatCards } from '../components/StatCards';
import type { ClassItem, EntityItem, HealthResponse, PropertyItem } from '../types';

export function DashboardPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [entities, setEntities] = useState<EntityItem[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [healthRes, classRes, propertyRes, entityRes] = await Promise.all([
        api.health(),
        api.listClasses(),
        api.listProperties(),
        api.listEntities({ limit: 8 }),
      ]);
      setHealth(healthRes);
      setClasses(classRes);
      setProperties(propertyRes);
      setEntities(entityRes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const metrics = useMemo(() => {
    if (!health) return [];
    return [
      { label: 'Триплеты', value: health.triple_count },
      { label: 'Классы', value: health.class_count },
      { label: 'Object properties', value: health.object_property_count },
      { label: 'Datatype properties', value: health.datatype_property_count },
      { label: 'Сущности', value: health.individual_count },
      { label: 'Backend status', value: health.status },
    ];
  }, [health]);

  return (
    <div className="page-section">
      <PageHeader
        title="Ontology Workbench"
        subtitle="Панель управления FastAPI backend для OWL-онтологии. Здесь видно состояние графа, основные метрики и быстрый обзор знаний."
        tags={[`Backend: ${BASE_URL}`, 'React + Ant Design', 'CRUD + Search']}
        extra={<Button icon={<ReloadOutlined />} onClick={() => void load()} loading={loading}>Обновить</Button>}
      />

      <StatCards items={metrics} />

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={8}>
          <Card className="surface-card" title={<Space><ApiOutlined /> Последние сущности</Space>} loading={loading}>
            <List
              dataSource={entities}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={item.label}
                    description={<Space wrap>{item.class_ids.map((value) => <Tag key={value}>{value}</Tag>)}</Space>}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card className="surface-card" title={<Space><NodeIndexOutlined /> Примеры классов</Space>} loading={loading}>
            <List
              dataSource={classes.slice(0, 8)}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={item.label}
                    description={<Typography.Text type="secondary">{item.id}</Typography.Text>}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card className="surface-card" title={<Space><SearchOutlined /> Примеры свойств</Space>} loading={loading}>
            <List
              dataSource={properties.slice(0, 8)}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    title={item.label}
                    description={<Space wrap><Tag color={item.property_type === 'object' ? 'purple' : 'geekblue'}>{item.property_type}</Tag><span>{item.id}</span></Space>}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
