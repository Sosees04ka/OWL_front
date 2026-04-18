import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { App, Button, Card, Drawer, Input, Popconfirm, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import { ClassFormModal } from '../components/ClassFormModal';
import { JsonBlock } from '../components/JsonBlock';
import { PageHeader } from '../components/PageHeader';
import type { ClassItem } from '../types';

export function ClassesPage() {
  const { message, notification } = App.useApp();
  const [items, setItems] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ClassItem | null>(null);
  const [modalState, setModalState] = useState<{ open: boolean; mode: 'create' | 'edit'; record?: ClassItem | null }>({ open: false, mode: 'create', record: null });

  const load = async () => {
    setLoading(true);
    try {
      setItems(await api.listClasses());
    } catch (error: any) {
      notification.error({ message: 'Не удалось загрузить классы', description: error?.response?.data?.detail || error.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter((item) => [item.id, item.label, item.description || '', ...(item.parents || [])].join(' ').toLowerCase().includes(normalized));
  }, [items, query]);

  const openDetails = async (record: ClassItem) => {
    try {
      setSelected(await api.getClass(record.id));
    } catch (error: any) {
      notification.error({ message: 'Не удалось загрузить класс', description: error?.response?.data?.detail || error.message });
    }
  };

  const submit = async (values: Record<string, unknown>) => {
    try {
      if (modalState.mode === 'create') {
        await api.createClass(values);
        message.success('Класс создан');
      } else if (modalState.record) {
        await api.updateClass(modalState.record.id, values);
        message.success('Класс обновлён');
      }
      setModalState({ open: false, mode: 'create', record: null });
      await load();
    } catch (error: any) {
      notification.error({ message: 'Ошибка сохранения', description: error?.response?.data?.detail || error.message });
    }
  };

  const remove = async (id: string) => {
    try {
      await api.deleteClass(id);
      message.success('Класс удалён');
      if (selected?.id === id) setSelected(null);
      await load();
    } catch (error: any) {
      notification.error({ message: 'Ошибка удаления', description: error?.response?.data?.detail || error.message });
    }
  };

  const columns: ColumnsType<ClassItem> = [
    { title: 'ID', dataIndex: 'id', width: 220 },
    { title: 'Label', dataIndex: 'label' },
    { title: 'Parents', dataIndex: 'parents', render: (parents: string[] | undefined) => <Space wrap>{(parents || []).map((item) => <Tag key={item}>{item}</Tag>)}</Space> },
    { title: 'Описание', dataIndex: 'description', ellipsis: true },
    {
      title: 'Действия', key: 'actions', width: 170,
      render: (_, record) => (
        <Space>
          <Button icon={<EyeOutlined />} onClick={() => void openDetails(record)} />
          <Button icon={<EditOutlined />} onClick={() => setModalState({ open: true, mode: 'edit', record })} />
          <Popconfirm title="Удалить класс?" onConfirm={() => void remove(record.id)}>
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="page-section">
      <PageHeader
        title="Классы онтологии"
        subtitle="Полный CRUD для OWL-классов: создание, просмотр и изменение иерархии классов."
        tags={['GET /ontology/classes', 'POST /ontology/classes', 'PUT /ontology/classes/{id}', 'DELETE /ontology/classes/{id}']}
        extra={<Space><Button icon={<ReloadOutlined />} onClick={() => void load()} loading={loading}>Обновить</Button><Button type="primary" icon={<PlusOutlined />} onClick={() => setModalState({ open: true, mode: 'create', record: null })}>Новый класс</Button></Space>}
      />

      <Card className="surface-card">
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          <Input.Search placeholder="Поиск по ID, label и описанию" value={query} onChange={(e) => setQuery(e.target.value)} allowClear />
          <Table rowKey="id" columns={columns} dataSource={filtered} loading={loading} pagination={{ pageSize: 10 }} scroll={{ x: 1000 }} />
        </Space>
      </Card>

      <Drawer open={!!selected} onClose={() => setSelected(null)} width={560} title={selected?.label || 'Детали класса'}>
        {selected ? (
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <div>
              <Typography.Title level={4} style={{ marginBottom: 4 }}>{selected.label}</Typography.Title>
              <Typography.Text type="secondary">{selected.id}</Typography.Text>
            </div>
            <div><strong>URI:</strong><br />{selected.uri}</div>
            <div><strong>Родители:</strong><div className="entity-meta">{(selected.parents || []).map((item) => <Tag key={item}>{item}</Tag>)}</div></div>
            <div><strong>Дочерние классы:</strong><div className="entity-meta">{(selected.children || []).map((item) => <Tag color="purple" key={item}>{item}</Tag>)}</div></div>
            <div><strong>Экземпляры:</strong><div className="entity-meta">{(selected.instances || []).map((item) => <Tag color="green" key={item}>{item}</Tag>)}</div></div>
            <div><strong>Описание:</strong><p>{selected.description || '—'}</p></div>
            <JsonBlock value={selected} />
          </Space>
        ) : null}
      </Drawer>

      <ClassFormModal
        open={modalState.open}
        mode={modalState.mode}
        initialValues={modalState.record}
        classes={items}
        onCancel={() => setModalState({ open: false, mode: 'create', record: null })}
        onSubmit={submit}
      />
    </div>
  );
}
