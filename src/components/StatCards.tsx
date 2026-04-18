import { Card, Col, Row } from 'antd';

interface Props {
  items: Array<{ label: string; value: number | string }>;
}

export function StatCards({ items }: Props) {
  return (
    <Row gutter={[16, 16]}>
      {items.map((item) => (
        <Col xs={24} sm={12} lg={8} xl={6} key={item.label}>
          <Card className="metric-card">
            <div className="metric-value">{item.value}</div>
            <div className="metric-label">{item.label}</div>
          </Card>
        </Col>
      ))}
    </Row>
  );
}
