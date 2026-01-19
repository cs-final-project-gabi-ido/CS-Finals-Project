import React from "react";
import { Container, Row, Col, Card, Stack, Button, Spinner, Alert } from "react-bootstrap";

export default function ChartPanel({
    title = "Analytics",
    subtitle = "Overview",
    loading = false,
    error = "",
    onRefresh,
    onExport,
    children,
}) {
    return (
        <Container fluid className="py-4">
            <Row className="justify-content-center">
                <Col xs={12} lg={10} xl={9}>
                    <Card className="shadow-sm border-0">
                        <Card.Body className="p-4">
                            {/* Header */}
                            <div className="d-flex align-items-start justify-content-between flex-wrap gap-3 mb-3">
                                <div>
                                    <Card.Title className="mb-1 fs-4">{title}</Card.Title>
                                    <Card.Subtitle className="text-muted">{subtitle}</Card.Subtitle>
                                </div>

                                <Stack direction="horizontal" gap={2}>
                                    {onExport && (
                                        <Button variant="outline-secondary" size="sm" onClick={onExport}>
                                            Export
                                        </Button>
                                    )}
                                    {onRefresh && (
                                        <Button variant="primary" size="sm" onClick={onRefresh} disabled={loading}>
                                            {loading ? "Refreshing..." : "Refresh"}
                                        </Button>
                                    )}
                                </Stack>
                            </div>

                            {/* States */}
                            {error ? (
                                <Alert variant="danger" className="mb-3">
                                    {error}
                                </Alert>
                            ) : null}

                            {/* Chart wrapper */}
                            <div
                                className="bg-light rounded-3 border p-3"
                                style={{ minHeight: 420 }}
                            >
                                {loading ? (
                                    <div className="h-100 d-flex align-items-center justify-content-center">
                                        <Spinner animation="border" role="status" />
                                    </div>
                                ) : (
                                    <div style={{ width: "100%", height: "100%" }}>
                                        {children}
                                    </div>
                                )}
                            </div>

                            {/* Footer note */}
                            <div className="mt-3 small text-muted">
                                Tip: hover on bars to see exact values.
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}
