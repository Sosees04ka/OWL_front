import {
  ApartmentOutlined,
  AppstoreOutlined,
  DashboardOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Layout, Menu, Typography } from 'antd';
import { useMemo, useState } from 'react';
import { DashboardPage } from './pages/DashboardPage';
import { ClassesPage } from './pages/ClassesPage';
import { PropertiesPage } from './pages/PropertiesPage';
import { EntitiesPage } from './pages/EntitiesPage';
import { SearchPage } from './pages/SearchPage';

const { Header, Sider, Content } = Layout;

type PageKey = 'dashboard' | 'classes' | 'properties' | 'entities' | 'search';

export default function App() {
  const [current, setCurrent] = useState<PageKey>('dashboard');

  const page = useMemo(() => {
    switch (current) {
      case 'classes':
        return <ClassesPage />;
      case 'properties':
        return <PropertiesPage />;
      case 'entities':
        return <EntitiesPage />;
      case 'search':
        return <SearchPage />;
      default:
        return <DashboardPage />;
    }
  }, [current]);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={270} style={{ background: '#081120' }} breakpoint="lg" collapsedWidth={80}>
        <div style={{ padding: 20, color: 'white' }}>
          <Typography.Title level={4} style={{ color: 'white', margin: 0 }}>Ontology UI</Typography.Title>
          <Typography.Text style={{ color: 'rgba(255,255,255,0.65)' }}>React + Ant Design</Typography.Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[current]}
          onClick={(event) => setCurrent(event.key as PageKey)}
          items={[
            { key: 'dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
            { key: 'classes', icon: <AppstoreOutlined />, label: 'Классы' },
            { key: 'properties', icon: <ApartmentOutlined />, label: 'Свойства' },
            { key: 'entities', icon: <ApartmentOutlined />, label: 'Сущности' },
            { key: 'search', icon: <SearchOutlined />, label: 'Поиск' },
          ]}
        />
      </Sider>
      <Layout>
        <Header style={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)', borderBottom: '1px solid rgba(15,23,42,0.08)', display: 'flex', alignItems: 'center', paddingInline: 24 }}>
          <Typography.Text strong>Frontend для backend по онтологии</Typography.Text>
        </Header>
        <Content style={{ padding: 24 }}>{page}</Content>
      </Layout>
    </Layout>
  );
}
