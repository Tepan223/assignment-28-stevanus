'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Space,
  Popconfirm,
  message,
  Spin,
  Card,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  TeamOutlined,
} from '@ant-design/icons';

export default function StudentsCRUD() {
  const [students, setStudents] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form] = Form.useForm();
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deletingIds, setDeletingIds] = useState(new Set());
  const [searchText, setSearchText] = useState('');

  const fetchStudents = async () => {
    setTableLoading(true);
    try {
      const res = await fetch('/api/students');
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch {
      message.error('Gagal memuat data siswa.');
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const openAddModal = () => {
    form.resetFields();
    setIsEditing(false);
    setEditingStudent(null);
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    form.setFieldsValue(record);
    setIsEditing(true);
    setEditingStudent(record);
    setModalOpen(true);
  };

  const createStudent = async (values) => {
    setSubmitLoading(true);
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error();
      message.success('Siswa berhasil ditambahkan.');
      setModalOpen(false);
      await fetchStudents();
    } catch {
      message.error('Gagal menambahkan siswa.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const updateStudent = async (id, values) => {
    setSubmitLoading(true);
    try {
      const res = await fetch(`/api/students/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error();
      message.success('Data siswa berhasil diperbarui.');
      setModalOpen(false);
      await fetchStudents();
    } catch {
      message.error('Gagal memperbarui siswa.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const deleteStudent = async (id) => {
    setDeletingIds((prev) => new Set(prev).add(id));
    try {
      const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      message.success('Siswa berhasil dihapus.');
      await fetchStudents();
    } catch {
      message.error('Gagal menghapus siswa.');
    } finally {
      setDeletingIds((prev) => {
        const s = new Set(prev);
        s.delete(id);
        return s;
      });
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (isEditing && editingStudent?.id) {
        await updateStudent(editingStudent.id, values);
      } else {
        await createStudent(values);
      }
    } catch {}
  };

  const columns = [
    {
      title: 'Nama',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'Usia',
      dataIndex: 'age',
      key: 'age',
      width: 100,
      sorter: (a, b) => a.age - b.age,
    },
    {
      title: 'Kelas',
      dataIndex: 'className',
      key: 'className',
    },
    {
      title: 'Aksi',
      key: 'actions',
      width: 160,
      render: (_, record) => {
        const id = record.id;
        const deleting = deletingIds.has(id);
        return (
          <Space>
            <Button
              type="default"
              icon={<EditOutlined />}
              onClick={() => openEditModal(record)}
              size="small"
            >
              Edit
            </Button>
            <Popconfirm
              title="Hapus data ini?"
              onConfirm={() => deleteStudent(id)}
              okText="Ya"
              cancelText="Batal"
            >
              <Button
                type="primary"
                danger
                icon={<DeleteOutlined />}
                size="small"
                loading={deleting}
              >
                Hapus
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  const filteredStudents = useMemo(() => {
    const q = searchText.toLowerCase();
    return students.filter((s) => s.name.toLowerCase().includes(q));
  }, [students, searchText]);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f5f6fa',
        padding: '32px 48px',
      }}
    >
      <Card
        bordered={false}
        style={{
          borderRadius: 16,
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #1677ff, #69b1ff)',
            color: '#fff',
            padding: '20px 24px',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            margin: '-24px -24px 24px -24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <TeamOutlined /> Daftar Siswa
          </h2>
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openAddModal}
              style={{ background: '#fff', color: '#1677ff' }}
            >
              Tambah
            </Button>
            <Button icon={<ReloadOutlined />} onClick={fetchStudents}>
              Muat Ulang
            </Button>
          </Space>
        </div>

        <Space
          style={{
            marginBottom: 16,
            width: '100%',
            justifyContent: 'space-between',
          }}
        >
          <Input.Search
            placeholder="Cari nama siswa..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 300 }}
            value={searchText}
          />
          <div style={{ color: 'rgba(0,0,0,0.45)' }}>
            {filteredStudents.length} siswa ditampilkan
          </div>
        </Space>

        <Spin spinning={tableLoading}>
          <Table
            dataSource={filteredStudents.map((s, i) => ({ key: s.id ?? i, ...s }))}
            columns={columns}
            pagination={{ pageSize: 8 }}
            rowClassName="custom-row"
            style={{ borderRadius: 12, overflow: 'hidden' }}
          />
        </Spin>
      </Card>

      <Modal
        title={isEditing ? 'Edit Siswa' : 'Tambah Siswa'}
        open={modalOpen}
        onOk={handleModalOk}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        confirmLoading={submitLoading}
        okText={isEditing ? 'Simpan' : 'Tambah'}
        centered
        style={{ borderRadius: 12 }}
      >
        <Form form={form} layout="vertical" initialValues={{ age: 16 }}>
          <Form.Item
            name="name"
            label="Nama"
            rules={[{ required: true, message: 'Masukkan nama siswa' }]}
          >
            <Input placeholder="Nama siswa" />
          </Form.Item>

          <Form.Item
            name="age"
            label="Usia"
            rules={[{ required: true, message: 'Masukkan usia siswa' }]}
          >
            <InputNumber style={{ width: '100%' }} min={1} max={150} />
          </Form.Item>

          <Form.Item
            name="className"
            label="Kelas"
            rules={[{ required: true, message: 'Masukkan kelas siswa' }]}
          >
            <Input placeholder="contoh: XI RPL / 10 IPA" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
