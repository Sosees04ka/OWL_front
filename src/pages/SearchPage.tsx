import { PlayCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { App, Button, Card, Col, Form, Input, InputNumber, Row, Select, Tabs, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { PageHeader } from '../components/PageHeader';
import { SearchPathResult } from '../components/SearchPathResult';
import { SearchResultList } from '../components/SearchResultList';
import type { ClassItem, EntityItem, SearchPathResponse, SearchResponse } from '../types';

export function SearchPage() {
  const { notification } = App.useApp();
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [entities, setEntities] = useState<EntityItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [pathResult, setPathResult] = useState<SearchPathResponse | null>(null);
  const [activeKey, setActiveKey] = useState('exact');
  const [exactForm] = Form.useForm();
  const [textForm] = Form.useForm();
  const [structuredForm] = Form.useForm();
  const [semanticForm] = Form.useForm();
  const [graphForm] = Form.useForm();
  const [hybridForm] = Form.useForm();
  const [pathForm] = Form.useForm();

  const loadMeta = async () => {
    try {
      const [classRes, entityRes] = await Promise.all([api.listClasses(), api.listEntities({ limit: 500 })]);
      setClasses(classRes);
      setEntities(entityRes);
    } catch (error: any) {
      notification.error({ message: 'Не удалось загрузить справочники для поиска', description: error?.response?.data?.detail || error.message });
    }
  };

  useEffect(() => { void loadMeta(); }, []);

  const centuryOptions = entities.filter((item) => item.class_ids.includes('Century')).map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }));
  const periodOptions = entities.filter((item) => item.class_ids.includes('HistoricalPeriod')).map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }));

  const entityOptions = entities.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }));

  const validatePathDepth = (_: unknown, value?: string) => {
    if (!value || value === 'max' || /^[1-9]\d*$/.test(value)) {
      return Promise.resolve();
    }

    return Promise.reject(new Error('Укажи положительное число или max'));
  };

  const execute = async (fn: () => Promise<SearchResponse>) => {
    setLoading(true);
    try {
      setPathResult(null);
      setResult(await fn());
    } catch (error: any) {
      notification.error({ message: 'Ошибка поиска', description: error?.response?.data?.detail || error.message });
    } finally {
      setLoading(false);
    }
  };

  const executePath = async (fn: () => Promise<SearchPathResponse>) => {
    setLoading(true);
    try {
      setResult(null);
      setPathResult(await fn());
    } catch (error: any) {
      notification.error({ message: 'Ошибка построения пути', description: error?.response?.data?.detail || error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-section">
      <PageHeader
        title="Поиск по онтологии"
        subtitle="Интерфейс для всех поисковых стратегий backend: exact, text, structured, semantic-lite, graph, hybrid и path."
        tags={['/search/exact', '/search/text', '/search/structured', '/search/semantic-lite', '/search/graph', '/search/hybrid', '/search/path']}
        extra={<Button icon={<ReloadOutlined />} onClick={() => void loadMeta()}>Обновить справочники</Button>}
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={10}>
          <Card className="surface-card" title="Параметры поиска">
            <Tabs activeKey={activeKey} onChange={setActiveKey} items={[
              {
                key: 'exact',
                label: 'Exact',
                children: (
                  <Form form={exactForm} layout="vertical" initialValues={{ limit: 20 }} onFinish={(values) => void execute(() => api.searchExact(values))}>
                    <Form.Item name="q" label="Запрос" rules={[{ required: true, message: 'Укажи текст запроса' }]}><Input placeholder="Пётр I" /></Form.Item>
                    <Form.Item name="limit" label="Лимит"><InputNumber min={1} max={100} style={{ width: '100%' }} /></Form.Item>
                    <Button type="primary" htmlType="submit" icon={<PlayCircleOutlined />} loading={loading}>Запустить exact</Button>
                  </Form>
                ),
              },
              {
                key: 'text',
                label: 'Text',
                children: (
                  <Form form={textForm} layout="vertical" initialValues={{ limit: 20 }} onFinish={(values) => void execute(() => api.searchText(values))}>
                    <Form.Item name="q" label="Запрос" rules={[{ required: true, message: 'Укажи текст запроса' }]}><Input /></Form.Item>
                    <Form.Item name="class_id" label="Фильтр по классу"><Select allowClear showSearch optionFilterProp="label" options={classes.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} /></Form.Item>
                    <Form.Item name="limit" label="Лимит"><InputNumber min={1} max={100} style={{ width: '100%' }} /></Form.Item>
                    <Button type="primary" htmlType="submit" icon={<PlayCircleOutlined />} loading={loading}>Запустить text</Button>
                  </Form>
                ),
              },
              {
                key: 'structured',
                label: 'Structured',
                children: (
                  <Form form={structuredForm} layout="vertical" initialValues={{ limit: 20 }} onFinish={(values) => void execute(() => api.searchStructured(values))}>
                    <Form.Item name="q" label="Запрос"><Input placeholder="Можно оставить пустым" /></Form.Item>
                    <Form.Item name="class_id" label="Класс"><Select allowClear showSearch optionFilterProp="label" options={classes.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} /></Form.Item>
                    <Form.Item name="century_id" label="Век"><Select allowClear showSearch optionFilterProp="label" options={centuryOptions} /></Form.Item>
                    <Form.Item name="period_id" label="Период"><Select allowClear showSearch optionFilterProp="label" options={periodOptions} /></Form.Item>
                    <Form.Item name="limit" label="Лимит"><InputNumber min={1} max={100} style={{ width: '100%' }} /></Form.Item>
                    <Button type="primary" htmlType="submit" icon={<PlayCircleOutlined />} loading={loading}>Запустить structured</Button>
                  </Form>
                ),
              },
              {
                key: 'semantic-lite',
                label: 'Semantic-lite',
                children: (
                  <Form form={semanticForm} layout="vertical" initialValues={{ limit: 20 }} onFinish={(values) => void execute(() => api.searchSemanticLite(values))}>
                    <Form.Item name="q" label="Запрос" rules={[{ required: true, message: 'Укажи текст запроса' }]}><Input /></Form.Item>
                    <Form.Item name="limit" label="Лимит"><InputNumber min={1} max={100} style={{ width: '100%' }} /></Form.Item>
                    <Button type="primary" htmlType="submit" icon={<PlayCircleOutlined />} loading={loading}>Запустить semantic-lite</Button>
                  </Form>
                ),
              },
              {
                key: 'graph',
                label: 'Graph',
                children: (
                  <Form form={graphForm} layout="vertical" initialValues={{ depth: 2, limit: 20 }} onFinish={(values) => void execute(() => api.searchGraph(values))}>
                    <Form.Item name="entity_id" label="Стартовая сущность" rules={[{ required: true, message: 'Выбери сущность' }]}><Select showSearch optionFilterProp="label" options={entityOptions} /></Form.Item>
                    <Form.Item name="depth" label="Глубина"><InputNumber min={1} max={4} style={{ width: '100%' }} /></Form.Item>
                    <Form.Item name="limit" label="Лимит"><InputNumber min={1} max={100} style={{ width: '100%' }} /></Form.Item>
                    <Button type="primary" htmlType="submit" icon={<PlayCircleOutlined />} loading={loading}>Запустить graph</Button>
                  </Form>
                ),
              },
              {
                key: 'hybrid',
                label: 'Hybrid',
                children: (
                  <Form form={hybridForm} layout="vertical" initialValues={{ limit: 20 }} onFinish={(values) => void execute(() => api.searchHybrid(values))}>
                    <Form.Item name="q" label="Запрос" rules={[{ required: true, message: 'Укажи текст запроса' }]}><Input /></Form.Item>
                    <Form.Item name="class_id" label="Класс"><Select allowClear showSearch optionFilterProp="label" options={classes.map((item) => ({ value: item.id, label: `${item.label} (${item.id})` }))} /></Form.Item>
                    <Form.Item name="century_id" label="Век"><Select allowClear showSearch optionFilterProp="label" options={centuryOptions} /></Form.Item>
                    <Form.Item name="period_id" label="Период"><Select allowClear showSearch optionFilterProp="label" options={periodOptions} /></Form.Item>
                    <Form.Item name="limit" label="Лимит"><InputNumber min={1} max={100} style={{ width: '100%' }} /></Form.Item>
                    <Button type="primary" htmlType="submit" icon={<PlayCircleOutlined />} loading={loading}>Запустить hybrid</Button>
                  </Form>
                ),
              },
              {
                key: 'path',
                label: 'Path',
                children: (
                  <Form form={pathForm} layout="vertical" initialValues={{ max_depth: 5 }} onFinish={(values) => void executePath(() => api.searchPath(values))}>
                    <Form.Item name="source_entity_id" label="Источник" rules={[{ required: true, message: 'Выбери исходную сущность' }]}><Select showSearch optionFilterProp="label" options={entityOptions} /></Form.Item>
                    <Form.Item name="target_entity_id" label="Цель" rules={[{ required: true, message: 'Выбери целевую сущность' }]}><Select showSearch optionFilterProp="label" options={entityOptions} /></Form.Item>
                    <Form.Item name="max_depth" label="Максимальная глубина" rules={[{ validator: validatePathDepth }]}><Input placeholder="5 или max" /></Form.Item>
                    <Button type="primary" htmlType="submit" icon={<PlayCircleOutlined />} loading={loading}>Построить путь</Button>
                  </Form>
                ),
              },
            ]} />
          </Card>
        </Col>
        <Col xs={24} xl={14}>
          {pathResult ? <SearchPathResult data={pathResult} loading={loading} /> : <SearchResultList data={result} loading={loading} />}
          <Card className="surface-card" style={{ marginTop: 16 }}>
            <Typography.Title level={5}>Как читать результаты</Typography.Title>
            <ul>
              <li><strong>Exact</strong> — точное совпадение label или id.</li>
              <li><strong>Text</strong> — лексический поиск по label и description.</li>
              <li><strong>Structured</strong> — поиск с фильтрами по классу, веку и периоду.</li>
              <li><strong>Semantic-lite</strong> — n-граммная похожесть.</li>
              <li><strong>Graph</strong> — обход графа от выбранной сущности.</li>
              <li><strong>Hybrid</strong> — комбинация лексики, trigram, контекста графа и структуры.</li>
              <li><strong>Path</strong> — кратчайшая история шагов между двумя сущностями по связям онтологии.</li>
            </ul>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
