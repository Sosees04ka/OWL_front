import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Form, Input, Modal, Select, Space } from 'antd';
import { useEffect } from 'react';
import type { ClassItem, EntityItem, PropertyItem } from '../types';

interface Props {
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: Record<string, unknown>) => Promise<void>;
  classes: ClassItem[];
  entities: EntityItem[];
  properties: PropertyItem[];
  initialValues?: Partial<EntityItem> | null;
  mode: 'create' | 'edit';
}

export function EntityFormModal({ open, onCancel, onSubmit, classes, entities, properties, initialValues, mode }: Props) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        id: initialValues?.id,
        label: initialValues?.label,
        class_ids: initialValues?.class_ids ?? [],
        description: initialValues?.description,
        literals: initialValues?.literals ?? [],
        relations: initialValues?.relations?.map((item) => ({ property_id: item.property_id, target_id: item.target_id })) ?? [],
      });
    } else {
      form.resetFields();
    }
  }, [open, initialValues, form]);

  const datatypeProperties = properties.filter((item) => item.property_type === 'datatype');
  const objectProperties = properties.filter((item) => item.property_type === 'object');

  return (
    <Modal
      open={open}
      width={920}
      title={mode === 'create' ? 'Создать сущность' : 'Редактировать сущность'}
      okText={mode === 'create' ? 'Создать' : 'Сохранить'}
      cancelText="Отмена"
      onCancel={onCancel}
      onOk={async () => {
        const values = await form.validateFields();
        await onSubmit(values);
      }}
      destroyOnClose
    >
      <Form form={form} layout="vertical" initialValues={{ class_ids: [], literals: [], relations: [] }}>
        <Form.Item name="id" label="ID" rules={[{ required: mode === 'create', message: 'Укажи идентификатор' }]}>
          <Input disabled={mode === 'edit'} placeholder="Peter_I" />
        </Form.Item>
        <Form.Item name="label" label="Label" rules={[{ required: true, message: 'Укажи label' }]}>
          <Input placeholder="Пётр I" />
        </Form.Item>
        <Form.Item name="class_ids" label="Классы" rules={[{ required: true, type: 'array', min: 1, message: 'Выбери хотя бы один класс' }]}>
          <Select mode="multiple" optionFilterProp="label" showSearch options={classes.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} />
        </Form.Item>
        <Form.Item name="description" label="Описание">
          <Input.TextArea rows={3} placeholder="Краткое описание сущности" />
        </Form.Item>

        <Form.List name="literals">
          {(fields, { add, remove }) => (
            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>Литералы</strong>
                <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>Добавить literal</Button>
              </div>
              {fields.map((field) => (
                <Space key={field.key} align="baseline" wrap style={{ display: 'flex' }}>
                  <Form.Item {...field} name={[field.name, 'property_id']} rules={[{ required: true, message: 'Свойство' }]}>
                    <Select style={{ width: 220 }} placeholder="Свойство" optionFilterProp="label" showSearch options={datatypeProperties.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} />
                  </Form.Item>
                  <Form.Item {...field} name={[field.name, 'value']} rules={[{ required: true, message: 'Значение' }]}>
                    <Input style={{ width: 240 }} placeholder="Значение" />
                  </Form.Item>
                  <Form.Item {...field} name={[field.name, 'datatype']}>
                    <Input style={{ width: 260 }} placeholder="Datatype URI" />
                  </Form.Item>
                  <Form.Item {...field} name={[field.name, 'language']}>
                    <Input style={{ width: 100 }} placeholder="lang" />
                  </Form.Item>
                  <MinusCircleOutlined onClick={() => remove(field.name)} />
                </Space>
              ))}
            </div>
          )}
        </Form.List>

        <div style={{ height: 16 }} />

        <Form.List name="relations">
          {(fields, { add, remove }) => (
            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>Связи</strong>
                <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>Добавить relation</Button>
              </div>
              {fields.map((field) => (
                <Space key={field.key} align="baseline" wrap style={{ display: 'flex' }}>
                  <Form.Item {...field} name={[field.name, 'property_id']} rules={[{ required: true, message: 'Свойство' }]}>
                    <Select style={{ width: 250 }} placeholder="Object property" optionFilterProp="label" showSearch options={objectProperties.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} />
                  </Form.Item>
                  <Form.Item {...field} name={[field.name, 'target_id']} rules={[{ required: true, message: 'Целевая сущность' }]}>
                    <Select style={{ width: 320 }} placeholder="Target entity" optionFilterProp="label" showSearch options={entities.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} />
                  </Form.Item>
                  <MinusCircleOutlined onClick={() => remove(field.name)} />
                </Space>
              ))}
            </div>
          )}
        </Form.List>
      </Form>
    </Modal>
  );
}
