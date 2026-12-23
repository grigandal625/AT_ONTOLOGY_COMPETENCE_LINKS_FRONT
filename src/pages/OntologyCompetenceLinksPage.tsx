import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Alert, App, Button, Card, Col, Empty, Row, Space, Spin, Table, Tag, Typography } from "antd";
import type { TableProps } from "antd";
import { ArrowLeftOutlined, UnorderedListOutlined } from "@ant-design/icons";
import { getErrorMessage } from "../api/client";
import CourseTree from "../components/CourseTree";
import LinkWeightCell from "../components/LinkWeightCell";
import type { CompetenceLink, CompetenceNode, CourseTreeNode } from "../types/api";
import { findCourseNode } from "../utils/tree";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../redux/store";
import {
  createElementLinkThunk,
  deleteElementLinkThunk,
  fetchElementLinksData,
  setExpandedKeys,
  setSelectedElement,
  updateElementLinkThunk,
} from "../redux/elementLinksSlice";

function competenceLabel(node: CompetenceNode): string {
  return node.code || node.label || node.name || "—";
}

function ElementLinksView({ id, elementId }: { id: string; elementId: string | null }) {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { message, modal } = App.useApp();
  const {
    ontology,
    courseTree,
    competenceTree,
    links,
    expandedKeys,
    loading,
    error,
    selectedElementId,
  } = useSelector((state: RootState) => state.elementLinks);
  const [editingCompetenceId, setEditingCompetenceId] = useState<string | null>(null);
  const [savingCompetenceId, setSavingCompetenceId] = useState<string | null>(null);

  useEffect(() => {
    void dispatch(fetchElementLinksData(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (loading || !ontology) {
      return;
    }
    if (elementId && !findCourseNode(courseTree, elementId)) {
      navigate(`/ontologies/${id}`, { replace: true });
      return;
    }
    if (selectedElementId !== (elementId ?? null)) {
      dispatch(setSelectedElement(elementId ?? null));
    }
  }, [courseTree, dispatch, elementId, id, loading, navigate, ontology, selectedElementId]);

  const activeElement: CourseTreeNode | null = elementId
    ? findCourseNode(courseTree, elementId)
    : null;

  const linkByCompetence = new Map<string, CompetenceLink>();
  if (activeElement) {
    for (const link of links) {
      if (link.element_id === activeElement.id) {
        linkByCompetence.set(link.competence_id, link);
      }
    }
  }

  const saveLink = async (competence: CompetenceNode, weight: number) => {
    if (!activeElement) {
      return;
    }
    const existing = linkByCompetence.get(competence.id);
    setSavingCompetenceId(competence.id);
    try {
      if (existing) {
        await dispatch(
          updateElementLinkThunk({
            ontologyId: id,
            elementId: activeElement.id,
            linkId: existing.id,
            data: { weight },
          }),
        ).unwrap();
      } else {
        await dispatch(
          createElementLinkThunk({
            ontologyId: id,
            elementId: activeElement.id,
            data: { competence_id: competence.id, weight },
          }),
        ).unwrap();
      }
      setEditingCompetenceId(null);
      message.success(existing ? "Вес связи изменён" : "Связь создана");
    } catch (err) {
      message.error(getErrorMessage(err));
    } finally {
      setSavingCompetenceId(null);
    }
  };

  const confirmDelete = (competence: CompetenceNode, link: CompetenceLink) => {
    if (!activeElement) {
      return;
    }
    modal.confirm({
      title: "Удалить связь?",
      content: `Удалить связь компетенции «${competenceLabel(competence)}» с элементом «${
        activeElement.label || activeElement.name
      }»?`,
      okText: "Удалить",
      cancelText: "Отмена",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await dispatch(
            deleteElementLinkThunk({
              ontologyId: id,
              elementId: activeElement.id,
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

  const columns: TableProps<CompetenceNode>["columns"] = [
    {
      title: "Код компетенции",
      key: "code",
      render: (_, node) => <span>{competenceLabel(node)}</span>,
    },
    {
      title: "Вес связи с элементом",
      key: "weight",
      width: 240,
      render: (_, node) => {
        const link = linkByCompetence.get(node.id);
        return (
          <LinkWeightCell
            link={link}
            editing={editingCompetenceId === node.id}
            saving={savingCompetenceId === node.id}
            onStartEdit={() => setEditingCompetenceId(node.id)}
            onCancelEdit={() => setEditingCompetenceId(null)}
            onSave={(weight) => saveLink(node, weight)}
            onDelete={() => {
              if (link) {
                confirmDelete(node, link);
              }
            }}
          />
        );
      },
    },
  ];

  return (
    <div className="page-container">
      <Space style={{ marginBottom: 16 }} className="no-print">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate("/")}>
          Назад
        </Button>
      </Space>

      <Space
        style={{ width: "100%", justifyContent: "space-between", marginBottom: 16 }}
        align="center"
        wrap
      >
        <div>
          <Typography.Title level={3} style={{ margin: 0 }}>
            {ontology?.label || ontology?.name || "Связи курса с компетенциями"}
          </Typography.Title>
          {ontology?.description ? (
            <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
              {ontology.description}
            </Typography.Paragraph>
          ) : null}
        </div>
        <Button
          icon={<UnorderedListOutlined />}
          onClick={() => navigate(`/ontologies/${id}/matrix`)}
        >
          Матрица
        </Button>
      </Space>

      {error ? <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} /> : null}

      <Row gutter={[16, 16]} align="top">
        <Col xs={24} md={9} lg={7}>
          <Card title="Структура курса">
            {loading ? (
              <Space style={{ width: "100%", justifyContent: "center", padding: 24 }}>
                <Spin />
              </Space>
            ) : (
              <CourseTree
                tree={courseTree}
                selectedId={activeElement?.id ?? null}
                onSelect={(nextElementId) => {
                  setEditingCompetenceId(null);
                  navigate(`/ontologies/${id}/elements/${nextElementId}`);
                }}
              />
            )}
          </Card>
        </Col>
        <Col xs={24} md={15} lg={17}>
          <Card>
            {!activeElement ? (
              <Empty description="Выберите элемент курса слева" />
            ) : (
              <Space direction="vertical" style={{ width: "100%" }} size="middle">
                <Space align="center" wrap>
                  <Typography.Title level={4} style={{ margin: 0 }}>
                    {activeElement.label || activeElement.name}
                  </Typography.Title>
                  <Tag color="blue">{activeElement.type_label}</Tag>
                </Space>
                <Table<CompetenceNode>
                  rowKey="id"
                  loading={loading}
                  columns={columns}
                  dataSource={competenceTree}
                  pagination={false}
                  locale={{ emptyText: "Компетенций нет" }}
                  expandable={{
                    expandedRowKeys: expandedKeys,
                    onExpandedRowsChange: (keys) =>
                      dispatch(setExpandedKeys(keys.map(String))),
                  }}
                />
              </Space>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default function OntologyCompetenceLinksPage() {
  const { id, elementId } = useParams<{ id: string; elementId?: string }>();
  if (!id) {
    return null;
  }
  return <ElementLinksView key={id} id={id} elementId={elementId ?? null} />;
}
