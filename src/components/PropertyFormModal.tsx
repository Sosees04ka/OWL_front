import { Modal, Form, Input, Select, Switch } from 'antd';
import { useEffect } from 'react';
import type { ClassItem, PropertyItem } from '../types';

interface Props {
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: Record<string, unknown>) => Promise<void>;
  classes: ClassItem[];
  properties: PropertyItem[];
  initialValues?: Partial<PropertyItem> | null;
  mode: 'create' | 'edit';
}

const datatypeOptions = [
  'http://www.w3.org/2001/XMLSchema#string',
  'http://www.w3.org/2001/XMLSchema#date',
  'http://www.w3.org/2001/XMLSchema#gYear',
  'http://www.w3.org/2001/XMLSchema#integer',
];

export function PropertyFormModal({ open, onCancel, onSubmit, classes, properties, initialValues, mode }: Props) {
  const [form] = Form.useForm();
  const propertyType = Form.useWatch('property_type', form);

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        id: initialValues?.id,
        label: initialValues?.label,
        property_type: initialValues?.property_type ?? 'object',
        domain_id: initialValues?.domain_id,
        range_id: initialValues?.range_id,
        range_datatype: initialValues?.range_datatype,
        inverse_of: initialValues?.inverse_of,
        transitive: initialValues?.transitive ?? false,
        description: initialValues?.description,
      });
    } else {
      form.resetFields();
    }
  }, [open, initialValues, form]);

  return (
    <Modal
      open={open}
      title={mode === 'create' ? 'Создать свойство' : 'Редактировать свойство'}
      okText={mode === 'create' ? 'Создать' : 'Сохранить'}
      cancelText="Отмена"
      onCancel={onCancel}
      onOk={async () => {
        const values = await form.validateFields();
        if (values.property_type === 'object') values.range_datatype = null;
        if (values.property_type === 'datatype') {
          values.range_id = null;
          values.inverse_of = null;
          values.transitive = false;
        }
        await onSubmit(values);
      }}
      destroyOnClose
    >
      <Form form={form} layout="vertical" initialValues={{ property_type: 'object', transitive: false }}>
        <Form.Item name="id" label="ID" rules={[{ required: mode === 'create', message: 'Укажи идентификатор' }]}>
          <Input disabled={mode === 'edit'} placeholder="hasAdvisor" />
        </Form.Item>
        <Form.Item name="label" label="Label" rules={[{ required: true, message: 'Укажи label' }]}>
          <Input placeholder="имеет советника" />
        </Form.Item>
        <Form.Item name="property_type" label="Тип свойства" rules={[{ required: true }]}>
          <Select options={[{ value: 'object', label: 'ObjectProperty' }, { value: 'datatype', label: 'DatatypeProperty' }]} />
        </Form.Item>
        <Form.Item name="domain_id" label="Domain">
          <Select allowClear showSearch optionFilterProp="label" options={classes.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} />
        </Form.Item>
        {propertyType === 'object' ? (
          <>
            <Form.Item name="range_id" label="Range">
              <Select allowClear showSearch optionFilterProp="label" options={classes.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} />
            </Form.Item>
            <Form.Item name="inverse_of" label="Inverse Of">
              <Select allowClear showSearch optionFilterProp="label" options={properties.filter((p) => p.property_type === 'object').map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} />
            </Form.Item>
            <Form.Item name="transitive" label="Транзитивное свойство" valuePropName="checked">
              <Switch />
            </Form.Item>
          </>
        ) : (
          <Form.Item name="range_datatype" label="Datatype range">
            <Select allowClear options={datatypeOptions.map((value) => ({ value, label: value }))} />
          </Form.Item>
        )}
        <Form.Item name="description" label="Описание">
          <Input.TextArea rows={4} placeholder="Описание свойства" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
