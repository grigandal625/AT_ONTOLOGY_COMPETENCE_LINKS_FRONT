import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  Alert,
  App,
  Button,
  Card,
  Empty,
  Segmented,
  Space,
  Spin,
  Table,
  Tag,
  Tooltip,
  Typography,
} from "antd";
import type { TableProps } from "antd";
import { ArrowLeftOutlined, PrinterOutlined } from "@ant-design/icons";
import { getErrorMessage } from "../api/client";
import LinkWeightCell from "../components/LinkWeightCell";
import type { CompetenceLink, CompetenceNode, CourseTreeNode } from "../types/api";
import { formatWeight } from "../utils/format";
import { flattenCompetenceTree, flattenCourseTree } from "../utils/tree";
import type { FlatCourseElement } from "../utils/tree";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../redux/store";
import {
  createMatrixLinkThunk,
  deleteMatrixLinkThunk,
  fetchMatrixData,
  updateMatrixLinkThunk,
} from "../redux/matrixSlice";

type ViewMode = "edit" | "print";

interface EditingCell {
  elementId: string;
  competenceId: string;
}

function competenceLabel(node: CompetenceNode): string {
  return node.code || node.label || node.name || "—";
}

function MatrixView({ id }: { id: string }) {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { message, modal } = App.useApp();
  const { ontology, courseTree, competenceTree, links, loading, error } = useSelector(
    (state: RootState) => state.matrix,
  );
  const [viewMode, setViewMode] = useState<ViewMode>("edit");
  const [editingCell, setEditingCell] = useState<EditingCell | null>(null);
  const [savingCell, setSavingCell] = useState<string | null>(null);

  useEffect(() => {
    void dispatch(fetchMatrixData(id));
  }, [dispatch, id]);

  const rows = flattenCourseTree(courseTree);
  const competenceEntries = flattenCompetenceTree(competenceTree);
  const linkByKey = new Map<string, CompetenceLink>();
  for (const link of links) {
    linkByKey.set(`${link.element_id}:${link.competence_id}`, link);
  }

  const handleModeChange = (value: ViewMode) => {
    setViewMode(value);
    if (value === "print") {
      setEditingCell(null);
    }
  };

  const handlePrint = () => {
    setEditingCell(null);
    setViewMode("print");
    window.setTimeout(() => window.print(), 50);
  };

  const saveLink = async (
    element: CourseTreeNode,
    competence: CompetenceNode,
    weight: number,
  ) => {
    const existing = linkByKey.get(`${element.id}:${competence.id}`);
    const cellKey = `${element.id}:${competence.id}`;
    setSavingCell(cellKey);
    try {
      if (existing) {
        await dispatch(
          updateMatrixLinkThunk({
            ontologyId: id,
            elementId: element.id,
            linkId: existing.id,
            data: { weight },
          }),
        ).unwrap();
      } else {
        await dispatch(
          createMatrixLinkThunk({
            ontologyId: id,
            elementId: element.id,
            data: { competence_id: competence.id, weight },
          }),
        ).unwrap();
      }
      setEditingCell(null);
      message.success(existing ? "Вес связи изменён" : "Связь создана");
    } catch (err) {
      message.error(getErrorMessage(err));
    } finally {
      setSavingCell(null);
    }
  };

  const confirmDelete = (
    element: CourseTreeNode,
    competence: CompetenceNode,
    link: CompetenceLink,
  ) => {
    modal.confirm({
      title: "Удалить связь?",
      content: `Удалить связь компетенции «${competenceLabel(competence)}» с элементом «${
        element.label || element.name
      }»?`,
      okText: "Удалить",
      cancelText: "Отмена",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await dispatch(
            deleteMatrixLinkThunk({
              ontologyId: id,
              elementId: element.id,
              linkId: link.id,
            }),
          ).unwrap();
          message.success("Связь удалена");
        } catch (err) {
          message.error(getErrorMessage(err));
        }
      },
    });
  };

  const columns: TableProps<FlatCourseElement>["columns"] = [
    {
      title: "Элемент курса",
      key: "element",
      width: 260,
      render: (_, row) => (
        <Space size={6} style={{ paddingLeft: row.depth * 16 }} align="center">
          {viewMode === "edit" ? <Tag color="blue">{row.node.type_label}</Tag> : null}
          <span>{row.node.label || row.node.name}</span>
        </Space>
      ),
    },
    ...competenceEntries.map(({ node }): NonNullable<TableProps<FlatCourseElement>["columns"]>[number] => ({
      title: (
        <Tooltip title={node.description || undefined}>
          <span>{competenceLabel(node)}</span>
        </Tooltip>
      ),
      key: node.id,
      width: 160,
      render: (_, row) => {
        const link = linkByKey.get(`${row.node.id}:${node.id}`);
        if (viewMode === "print") {
          return <span>{link ? formatWeight(link.weight) : "—"}</span>;
        }
        const cellKey = `${row.node.id}:${node.id}`;
        return (
          <LinkWeightCell
            link={link}
            editing={
              editingCell?.elementId === row.node.id && editingCell.competenceId === node.id
            }
            saving={savingCell === cellKey}
            onStartEdit={() =>
              setEditingCell({ elementId: row.node.id, competenceId: node.id })
            }
            onCancelEdit={() => setEditingCell(null)}
            onSave={(weight) => saveLink(row.node, node, weight)}
            onDelete={() => {
              if (link) {
                confirmDelete(row.node, node, link);
              }
            }}
          />
        );
      },
    })),
  ];

  return (
    <div
      className={
        viewMode === "print"
          ? "page-container matrix-page matrix-print-mode"
          : "page-container matrix-page"
      }
    >
      <Space style={{ marginBottom: 16 }} className="no-print">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate("/")}>
          Назад
        </Button>
        <Button onClick={() => navigate(`/ontologies/${id}`)}>По элементам</Button>
      </Space>

      <Typography.Title level={3} style={{ marginTop: 0 }}>
        Матрица связей{ontology ? `: ${ontology.label || ontology.name}` : ""}
      </Typography.Title>
      {ontology?.description ? (
        <Typography.Paragraph type="secondary">{ontology.description}</Typography.Paragraph>
      ) : null}

      {error ? (
        <Alert type="error" showIcon message={error} className="no-print" style={{ marginBottom: 16 }} />
      ) : null}

      <Card>
        {loading ? (
          <Space style={{ width: "100%", justifyContent: "center", padding: 32 }}>
            <Spin />
          </Space>
        ) : (
          <>
            <Space
              style={{ width: "100%", justifyContent: "space-between", marginBottom: 12 }}
              className="no-print"
              wrap
              align="center"
            >
              <Segmented<ViewMode>
                value={viewMode}
                onChange={handleModeChange}
                options={[
                  { label: "Режим редактирования", value: "edit" },
                  { label: "Режим печати", value: "print" },
                ]}
              />
              <Space align="center" wrap>
                <Button icon={<PrinterOutlined />} onClick={handlePrint}>
                  Печать
                </Button>
                <Typography.Text type="secondary">
                  Установите ориентацию горизонтально
                </Typography.Text>
              </Space>
            </Space>

            {rows.length === 0 ? (
              <Empty description="В структуре курса нет элементов" />
            ) : competenceEntries.length === 0 ? (
              <Empty description="В онтологии нет компетенций" />
            ) : (
              <Table<FlatCourseElement>
                rowKey={(row) => row.node.id}
                className="matrix-table"
                bordered
                pagination={false}
                columns={columns}
                dataSource={rows}
                scroll={viewMode === "edit" ? { x: "max-content" } : undefined}
              />
            )}
          </>
        )}
      </Card>
    </div>
  );
}

export default function CompetenceMatrixPage() {
  const { id } = useParams<{ id: string }>();
  if (!id) {
    return null;
  }
  return <MatrixView key={id} id={id} />;
}
