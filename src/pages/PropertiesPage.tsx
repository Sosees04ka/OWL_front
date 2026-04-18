import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { App, Button, Card, Drawer, Input, Popconfirm, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { JsonBlock } from '../components/JsonBlock';
import { PageHeader } from '../components/PageHeader';
import { PropertyFormModal } from '../components/PropertyFormModal';
import type { ClassItem, PropertyItem } from '../types';

export function PropertiesPage() {
  const { message, notification } = App.useApp();
  const [items, setItems] = useState<PropertyItem[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<PropertyItem | null>(null);
  const [modalState, setModalState] = useState<{ open: boolean; mode: 'create' | 'edit'; record?: PropertyItem | null }>({ open: false, mode: 'create', record: null });

  const load = async () => {
    setLoading(true);
    try {
      const [properties, classList] = await Promise.all([api.listProperties(), api.listClasses()]);
      setItems(properties);
      setClasses(classList);
    } catch (error: any) {
      notification.error({ message: 'Не удалось загрузить свойства', description: error?.response?.data?.detail || error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter((item) => [item.id, item.label, item.description || '', item.property_type, item.domain_id || '', item.range_id || '', item.range_datatype || ''].join(' ').toLowerCase().includes(normalized));
  }, [items, query]);

  const openDetails = async (record: PropertyItem) => {
    try {
      setSelected(await api.getProperty(record.id));
    } catch (error: any) {
      notification.error({ message: 'Не удалось загрузить свойство', description: error?.response?.data?.detail || error.message });
    }
  };

  const submit = async (values: Record<string, unknown>) => {
    try {
      if (modalState.mode === 'create') {
        await api.createProperty(values);
        message.success('Свойство создано');
      } else if (modalState.record) {
        await api.updateProperty(modalState.record.id, values);
        message.success('Свойство обновлено');
      }
      setModalState({ open: false, mode: 'create', record: null });
      await load();
    } catch (error: any) {
      notification.error({ message: 'Ошибка сохранения', description: error?.response?.data?.detail || error.message });
    }
  };

  const remove = async (id: string) => {
    try {
      await api.deleteProperty(id);
      message.success('Свойство удалено');
      if (selected?.id === id) setSelected(null);
      await load();
    } catch (error: any) {
      notification.error({ message: 'Ошибка удаления', description: error?.response?.data?.detail || error.message });
    }
  };

  const columns: ColumnsType<PropertyItem> = [
    { title: 'ID', dataIndex: 'id', width: 220 },
    { title: 'Label', dataIndex: 'label' },
    { title: 'Тип', dataIndex: 'property_type', render: (value) => <Tag color={value === 'object' ? 'purple' : 'geekblue'}>{value}</Tag> },
    { title: 'Domain', dataIndex: 'domain_id' },
    { title: 'Range', render: (_, record) => record.range_id || record.range_datatype || '—' },
    { title: 'Flags', render: (_, record) => <Space wrap>{record.inverse_of ? <Tag color="cyan">inverse: {record.inverse_of}</Tag> : null}{record.transitive ? <Tag color="gold">transitive</Tag> : null}</Space> },
    {
      title: 'Действия', key: 'actions', width: 170,
      render: (_, record) => (
        <Space>
          <Button icon={<EyeOutlined />} onClick={() => void openDetails(record)} />
          <Button icon={<EditOutlined />} onClick={() => setModalState({ open: true, mode: 'edit', record })} />
          <Popconfirm title="Удалить свойство?" onConfirm={() => void remove(record.id)}>
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="page-section">
      <PageHeader
        title="Свойства онтологии"
        subtitle="Управление object и datatype properties, включая domain, range, inverseOf и transitive." 
        tags={['GET /ontology/properties', 'POST /ontology/properties', 'PUT /ontology/properties/{id}', 'DELETE /ontology/properties/{id}']}
        extra={<Space><Button icon={<ReloadOutlined />} onClick={() => void load()} loading={loading}>Обновить</Button><Button type="primary" icon={<PlusOutlined />} onClick={() => setModalState({ open: true, mode: 'create', record: null })}>Новое свойство</Button></Space>}
      />

      <Card className="surface-card">
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          <Input.Search placeholder="Поиск по ID, label, типу и range" value={query} onChange={(e) => setQuery(e.target.value)} allowClear />
          <Table rowKey="id" columns={columns} dataSource={filtered} loading={loading} pagination={{ pageSize: 10 }} scroll={{ x: 1200 }} />
        </Space>
      </Card>

      <Drawer open={!!selected} onClose={() => setSelected(null)} width={560} title={selected?.label || 'Детали свойства'}>
        {selected ? (
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <div>
              <Typography.Title level={4} style={{ marginBottom: 4 }}>{selected.label}</Typography.Title>
              <Typography.Text type="secondary">{selected.id}</Typography.Text>
            </div>
            <div><strong>URI:</strong><br />{selected.uri}</div>
            <div><strong>Тип:</strong> <Tag color={selected.property_type === 'object' ? 'purple' : 'geekblue'}>{selected.property_type}</Tag></div>
            <div><strong>Domain:</strong> {selected.domain_id || '—'}</div>
            <div><strong>Range:</strong> {selected.range_id || selected.range_datatype || '—'}</div>
            <div><strong>Inverse Of:</strong> {selected.inverse_of || '—'}</div>
            <div><strong>Transitive:</strong> {selected.transitive ? 'Да' : 'Нет'}</div>
            <div><strong>Описание:</strong><p>{selected.description || '—'}</p></div>
            <JsonBlock value={selected} />
          </Space>
        ) : null}
      </Drawer>

      <PropertyFormModal
        open={modalState.open}
        mode={modalState.mode}
        initialValues={modalState.record}
        classes={classes}
        properties={items}
        onCancel={() => setModalState({ open: false, mode: 'create', record: null })}
        onSubmit={submit}
      />
    </div>
  );
}
