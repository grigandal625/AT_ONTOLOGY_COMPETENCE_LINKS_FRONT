import { useState } from "react";
import { App, Input, Space, Spin } from "antd";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";

interface Props {
  initialValue: number | null;
  saving: boolean;
  onCancel: () => void;
  onSave: (value: number) => Promise<void>;
}

function parseWeight(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const value = Number(trimmed.replace(",", "."));
  if (!Number.isFinite(value)) {
    return null;
  }
  return value;
}

export default function InlineWeightEditor({
  initialValue,
  saving,
  onCancel,
  onSave,
}: Props) {
  const { message } = App.useApp();
  const [draft, setDraft] = useState(
    initialValue === null || initialValue === undefined ? "" : String(initialValue),
  );
  const parsed = parseWeight(draft);

  const confirm = async () => {
    if (saving) {
      return;
    }
    if (parsed === null) {
      message.warning("Введите числовое значение веса связи");
      return;
    }
    await onSave(parsed);
  };

  return (
    <Input
      size="small"
      value={draft}
      autoFocus
      disabled={saving}
      inputMode="decimal"
      aria-label="Вес связи"
      onChange={(event) => setDraft(event.target.value)}
      onPressEnter={() => void confirm()}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          onCancel();
        }
      }}
      suffix={
        saving ? (
          <Spin size="small" />
        ) : (
          <Space size={4}>
            <CheckOutlined
              role="button"
              aria-label="Подтвердить"
              style={{
                cursor: parsed === null ? "not-allowed" : "pointer",
                color: parsed === null ? "#bfbfbf" : "#52c41a",
              }}
              onClick={() => void confirm()}
            />
            <CloseOutlined
              role="button"
              aria-label="Отменить"
              style={{ cursor: "pointer", color: "#ff4d4f" }}
              onClick={onCancel}
            />
          </Space>
        )
      }
    />
  );
}
