import { Modal, Form, Input, Select } from 'antd';
import type { ClassItem } from '../types';
import { useEffect } from 'react';

interface Props {
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: Record<string, unknown>) => Promise<void>;
  classes: ClassItem[];
  initialValues?: Partial<ClassItem> | null;
  mode: 'create' | 'edit';
}

export function ClassFormModal({ open, onCancel, onSubmit, classes, initialValues, mode }: Props) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        id: initialValues?.id,
        label: initialValues?.label,
        parent_id: initialValues?.parents?.[0],
        description: initialValues?.description,
      });
    } else {
      form.resetFields();
    }
  }, [open, initialValues, form]);

  return (
    <Modal
      open={open}
      title={mode === 'create' ? 'Создать класс' : 'Редактировать класс'}
      okText={mode === 'create' ? 'Создать' : 'Сохранить'}
      cancelText="Отмена"
      onCancel={onCancel}
      onOk={async () => {
        const values = await form.validateFields();
        await onSubmit(values);
      }}
      destroyOnClose
    >
      <Form form={form} layout="vertical">
        <Form.Item name="id" label="ID" rules={[{ required: mode === 'create', message: 'Укажи идентификатор' }]}>
          <Input disabled={mode === 'edit'} placeholder="HistoricalFigure" />
        </Form.Item>
        <Form.Item name="label" label="Label" rules={[{ required: true, message: 'Укажи label' }]}>
          <Input placeholder="Историческая фигура" />
        </Form.Item>
        <Form.Item name="parent_id" label="Родительский класс">
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            options={classes.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))}
          />
        </Form.Item>
        <Form.Item name="description" label="Описание">
          <Input.TextArea rows={4} placeholder="Описание класса" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
