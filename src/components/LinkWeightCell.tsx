import { Button, Space } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import InlineWeightEditor from "./InlineWeightEditor";
import type { CompetenceLink } from "../types/api";
import { formatWeight } from "../utils/format";

interface Props {
  link?: CompetenceLink;
  editing: boolean;
  saving: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSave: (weight: number) => Promise<void>;
  onDelete: () => void;
}

export default function LinkWeightCell({
  link,
  editing,
  saving,
  onStartEdit,
  onCancelEdit,
  onSave,
  onDelete,
}: Props) {
  if (editing) {
    return (
      <InlineWeightEditor
        initialValue={link?.weight ?? null}
        saving={saving}
        onCancel={onCancelEdit}
        onSave={onSave}
      />
    );
  }

  if (link) {
    return (
      <Space size={4} align="center">
        <span
          className="inline-editable-text editable"
          onDoubleClick={onStartEdit}
          title="Двойной клик для редактирования"
        >
          {formatWeight(link.weight)}
        </span>
        <Button
          type="text"
          danger
          size="small"
          icon={<DeleteOutlined />}
          aria-label="Удалить связь"
          title="Удалить связь"
          onClick={onDelete}
        />
      </Space>
    );
  }

  return (
    <span
      className="inline-editable-text editable link-absent-text"
      onDoubleClick={onStartEdit}
      title="Двойной клик для создания связи"
    >
      связи нет
    </span>
  );
}
