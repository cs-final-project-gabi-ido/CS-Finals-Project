// SummaryCard.jsx
import Card from "react-bootstrap/Card";
import ListGroup from "react-bootstrap/ListGroup";
import Badge from "react-bootstrap/Badge";
import ProgressBar from "react-bootstrap/ProgressBar";

export default function SummaryCard({
    title = "סיכום",
    subtitle,
    items = [],
    footer,
    className = "",

    total,
    maxWidth = "1400px",
    showPercent = true,
    showProgress = false,
}) {
    const computedTotal =
        typeof total === "number"
            ? total
            : items.reduce((sum, it) => sum + (Number(it.value) || 0), 0);

    const calcPercent = (value) => {
        if (!computedTotal || computedTotal === 0) return 0;
        return Math.round(((Number(value) || 0) / computedTotal) * 100);
    };

    return (
        <Card
            dir="rtl"
            className={`shadow-sm border-0 w-100 ${className}`}
            style={{
                maxWidth,
                margin: "0 auto",
            }}
        >
            <Card.Body className="pb-2">
                <Card.Title className="mb-1">{title}</Card.Title>
                {subtitle && (
                    <Card.Subtitle className="text-muted">{subtitle}</Card.Subtitle>
                )}
            </Card.Body>

            <ListGroup variant="flush">
                {items.map((it, idx) => {
                    const percent = calcPercent(it.value);

                    return (
                        <ListGroup.Item key={idx} className="py-3">
                            <div className="d-flex align-items-center justify-content-between gap-3">
                                <span
                                    className="text-secondary"
                                    style={{
                                        flex: 1,
                                        minWidth: 200,
                                        wordBreak: "break-word",
                                    }}
                                >
                                    {it.label}
                                </span>

                                {showPercent && (
                                    <span
                                        className="text-muted"
                                        style={{
                                            width: 120,
                                            textAlign: "left",
                                            flexShrink: 0,
                                            fontSize: "0.9rem",
                                        }}
                                    >
                                        {computedTotal ? `${percent}%` : "-"}
                                    </span>
                                )}

                                <Badge
                                    bg={it.variant || "dark"}
                                    pill
                                    className="px-3 py-2 fs-6"
                                    style={{ flexShrink: 0, minWidth: 70 }}
                                >
                                    {it.value}
                                </Badge>
                            </div>

                            {showProgress && (
                                <div className="mt-2">
                                    <ProgressBar
                                        now={computedTotal ? percent : 0}
                                        variant={it.variant || "dark"}
                                        style={{ height: "8px" }}
                                    />
                                </div>
                            )}
                        </ListGroup.Item>
                    );
                })}
            </ListGroup>

            {footer && (
                <Card.Footer className="bg-white border-0 pt-2 text-muted">
                    {footer}
                </Card.Footer>
            )}
        </Card>
    );
}
