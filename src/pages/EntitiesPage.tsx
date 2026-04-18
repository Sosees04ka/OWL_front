import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { App, Button, Card, Col, Drawer, Form, Input, Popconfirm, Row, Select, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { EntityFormModal } from '../components/EntityFormModal';
import { JsonBlock } from '../components/JsonBlock';
import { PageHeader } from '../components/PageHeader';
import type { ClassItem, EntityItem, PropertyItem } from '../types';

export function EntitiesPage() {
  const { message, notification } = App.useApp();
  const [items, setItems] = useState<EntityItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<EntityItem | null>(null);
  const [filters, setFilters] = useState({ query: '', class_id: undefined as string | undefined });
  const [modalState, setModalState] = useState<{ open: boolean; mode: 'create' | 'edit'; record?: EntityItem | null }>({ open: false, mode: 'create', record: null });
  const [inlineLiteralForm] = Form.useForm();
  const [inlineRelationForm] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [entityRes, classRes, propertyRes] = await Promise.all([
        api.listEntities({ class_id: filters.class_id, limit: 500 }),
        api.listClasses(),
        api.listProperties(),
      ]);
      setItems(entityRes);
      setClasses(classRes);
      setProperties(propertyRes);
      if (selected) {
        try {
          setSelected(await api.getEntity(selected.id));
        } catch {
          setSelected(null);
        }
      }
    } catch (error: any) {
      notification.error({ message: 'Не удалось загрузить сущности', description: error?.response?.data?.detail || error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [filters.class_id]);

  const filtered = useMemo(() => {
    const normalized = filters.query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter((item) => [item.id, item.label, item.description || '', item.class_ids.join(' '), item.relations.map((r) => `${r.property_id} ${r.target_label || ''}`).join(' ')].join(' ').toLowerCase().includes(normalized));
  }, [items, filters.query]);

  const openDetails = async (record: EntityItem) => {
    try {
      setSelected(await api.getEntity(record.id));
    } catch (error: any) {
      notification.error({ message: 'Не удалось загрузить сущность', description: error?.response?.data?.detail || error.message });
    }
  };

  const submit = async (values: Record<string, unknown>) => {
    try {
      if (modalState.mode === 'create') {
        await api.createEntity(values);
        message.success('Сущность создана');
      } else if (modalState.record) {
        await api.updateEntity(modalState.record.id, values);
        message.success('Сущность обновлена');
      }
      setModalState({ open: false, mode: 'create', record: null });
      await load();
    } catch (error: any) {
      notification.error({ message: 'Ошибка сохранения', description: error?.response?.data?.detail || error.message });
    }
  };

  const remove = async (id: string) => {
    try {
      await api.deleteEntity(id);
      message.success('Сущность удалена');
      if (selected?.id === id) setSelected(null);
      await load();
    } catch (error: any) {
      notification.error({ message: 'Ошибка удаления', description: error?.response?.data?.detail || error.message });
    }
  };

  const addLiteral = async () => {
    if (!selected) return;
    try {
      const values = await inlineLiteralForm.validateFields();
      const updated = await api.addLiteral(selected.id, values);
      setSelected(updated);
      inlineLiteralForm.resetFields();
      message.success('Literal добавлен');
      await load();
    } catch (error: any) {
      if (error?.errorFields) return;
      notification.error({ message: 'Не удалось добавить literal', description: error?.response?.data?.detail || error.message });
    }
  };

  const addRelation = async () => {
    if (!selected) return;
    try {
      const values = await inlineRelationForm.validateFields();
      const updated = await api.addRelation(selected.id, values);
      setSelected(updated);
      inlineRelationForm.resetFields();
      message.success('Связь добавлена');
      await load();
    } catch (error: any) {
      if (error?.errorFields) return;
      notification.error({ message: 'Не удалось добавить связь', description: error?.response?.data?.detail || error.message });
    }
  };

  const removeLiteral = async (propertyId: string, value: string) => {
    if (!selected) return;
    try {
      const updated = await api.deleteLiteral(selected.id, propertyId, value);
      setSelected(updated);
      message.success('Literal удалён');
      await load();
    } catch (error: any) {
      notification.error({ message: 'Не удалось удалить literal', description: error?.response?.data?.detail || error.message });
    }
  };

  const removeRelation = async (propertyId: string, targetId: string) => {
    if (!selected) return;
    try {
      const updated = await api.deleteRelation(selected.id, propertyId, targetId);
      setSelected(updated);
      message.success('Связь удалена');
      await load();
    } catch (error: any) {
      notification.error({ message: 'Не удалось удалить связь', description: error?.response?.data?.detail || error.message });
    }
  };

  const columns: ColumnsType<EntityItem> = [
    { title: 'ID', dataIndex: 'id', width: 200 },
    { title: 'Label', dataIndex: 'label' },
    { title: 'Классы', dataIndex: 'class_ids', render: (values: string[]) => <Space wrap>{values.map((value) => <Tag key={value}>{value}</Tag>)}</Space> },
    { title: 'Literals', render: (_, record) => record.literals.length },
    { title: 'Relations', render: (_, record) => record.relations.length },
    {
      title: 'Действия', key: 'actions', width: 170,
      render: (_, record) => (
        <Space>
          <Button icon={<EyeOutlined />} onClick={() => void openDetails(record)} />
          <Button icon={<EditOutlined />} onClick={() => setModalState({ open: true, mode: 'edit', record })} />
          <Popconfirm title="Удалить сущность?" onConfirm={() => void remove(record.id)}>
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="page-section">
      <PageHeader
        title="Сущности"
        subtitle="CRUD для экземпляров онтологии, включая литералы и объектные связи."
        tags={['GET /ontology/entities', 'POST /ontology/entities', 'POST /ontology/entities/{id}/relations', 'POST /ontology/entities/{id}/literals']}
        extra={<Space><Button icon={<ReloadOutlined />} onClick={() => void load()} loading={loading}>Обновить</Button><Button type="primary" icon={<PlusOutlined />} onClick={() => setModalState({ open: true, mode: 'create', record: null })}>Новая сущность</Button></Space>}
      />

      <Card className="surface-card">
        <Row gutter={[12, 12]}>
          <Col xs={24} md={16}><Input.Search placeholder="Поиск по сущностям" value={filters.query} onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))} allowClear /></Col>
          <Col xs={24} md={8}><Select style={{ width: '100%' }} allowClear placeholder="Фильтр по классу" optionFilterProp="label" showSearch value={filters.class_id} onChange={(value) => setFilters((prev) => ({ ...prev, class_id: value }))} options={classes.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} /></Col>
        </Row>
        <div style={{ height: 16 }} />
        <Table rowKey="id" columns={columns} dataSource={filtered} loading={loading} pagination={{ pageSize: 10 }} scroll={{ x: 1200 }} />
      </Card>

      <Drawer open={!!selected} onClose={() => setSelected(null)} width={760} title={selected?.label || 'Детали сущности'}>
        {selected ? (
          <Space direction="vertical" size={20} style={{ width: '100%' }}>
            <div>
              <Typography.Title level={4} style={{ marginBottom: 4 }}>{selected.label}</Typography.Title>
              <Typography.Text type="secondary">{selected.id}</Typography.Text>
            </div>
            <div><strong>URI:</strong><br />{selected.uri}</div>
            <div><strong>Классы:</strong><div className="entity-meta">{selected.class_ids.map((item) => <Tag key={item}>{item}</Tag>)}</div></div>
            <div><strong>Описание:</strong><p>{selected.description || '—'}</p></div>

            <Card title="Literals" size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                {selected.literals.map((item, index) => (
                  <Card key={`${item.property_id}-${item.value}-${index}`} size="small">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                      <div>
                        <strong>{item.property_id}</strong>: {item.value}
                        <div className="small-muted">{item.datatype || item.language || 'без datatype/lang'}</div>
                      </div>
                      <Popconfirm title="Удалить literal?" onConfirm={() => void removeLiteral(item.property_id, item.value)}>
                        <Button danger size="small" icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </div>
                  </Card>
                ))}
                <Form form={inlineLiteralForm} layout="vertical">
                  <Row gutter={[12, 12]}>
                    <Col span={24}><strong>Добавить literal</strong></Col>
                    <Col xs={24} md={10}><Form.Item name="property_id" rules={[{ required: true, message: 'Свойство обязательно' }]}><Select placeholder="Datatype property" optionFilterProp="label" showSearch options={properties.filter((item) => item.property_type === 'datatype').map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} /></Form.Item></Col>
                    <Col xs={24} md={8}><Form.Item name="value" rules={[{ required: true, message: 'Укажи значение' }]}><Input placeholder="Значение" /></Form.Item></Col>
                    <Col xs={24} md={6}><Form.Item name="language"><Input placeholder="lang" /></Form.Item></Col>
                    <Col xs={24}><Form.Item name="datatype"><Input placeholder="Datatype URI, например xsd:date" /></Form.Item></Col>
                    <Col xs={24}><Button type="dashed" onClick={() => void addLiteral()}>Добавить literal</Button></Col>
                  </Row>
                </Form>
              </Space>
            </Card>

            <Card title="Relations" size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                {selected.relations.map((item, index) => (
                  <Card key={`${item.property_id}-${item.target_id}-${index}`} size="small">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                      <div>
                        <strong>{item.property_id}</strong> → {item.target_label || item.target_id}
                        <div className="small-muted">target_id: {item.target_id}</div>
                      </div>
                      <Popconfirm title="Удалить связь?" onConfirm={() => void removeRelation(item.property_id, item.target_id)}>
                        <Button danger size="small" icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </div>
                  </Card>
                ))}
                <Form form={inlineRelationForm} layout="vertical">
                  <Row gutter={[12, 12]}>
                    <Col span={24}><strong>Добавить relation</strong></Col>
                    <Col xs={24} md={10}><Form.Item name="property_id" rules={[{ required: true, message: 'Свойство обязательно' }]}><Select placeholder="Object property" optionFilterProp="label" showSearch options={properties.filter((item) => item.property_type === 'object').map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} /></Form.Item></Col>
                    <Col xs={24} md={14}><Form.Item name="target_id" rules={[{ required: true, message: 'Целевая сущность обязательна' }]}><Select placeholder="Target entity" optionFilterProp="label" showSearch options={items.filter((item) => item.id !== selected.id).map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} /></Form.Item></Col>
                    <Col xs={24}><Button type="dashed" onClick={() => void addRelation()}>Добавить relation</Button></Col>
                  </Row>
                </Form>
              </Space>
            </Card>

            <JsonBlock value={selected} />
          </Space>
        ) : null}
      </Drawer>

      <EntityFormModal
        open={modalState.open}
        mode={modalState.mode}
        initialValues={modalState.record}
        classes={classes}
        entities={items}
        properties={properties}
        onCancel={() => setModalState({ open: false, mode: 'create', record: null })}
        onSubmit={submit}
      />
    </div>
  );
}
