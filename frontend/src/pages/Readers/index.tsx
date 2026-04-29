import { useState, useEffect } from 'react'
import { Table, Button, Input, Space, Modal, Form, Popconfirm, message } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { readerApi } from '../../api'
import type { Reader } from '../../types'

const Readers = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<Reader[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editRecord, setEditRecord] = useState<Reader | null>(null)
  const [form] = Form.useForm<Reader>()

  const fetchData = async (page = 1, size = 10, kw = '') => {
    setLoading(true)
    try {
      const res = await readerApi.getPage(page, size, kw)
      if (res.code === 200) {
        setData(res.data.records)
        setTotal(res.data.total)
        setCurrent(page)
        setPageSize(size)
        setSearchKeyword(kw)
      }
    } catch (error) {
      console.error('获取读者列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAdd = () => {
    setEditRecord(null)
    form.resetFields()
    setModalOpen(true)
  }

  const handleEdit = (record: Reader) => {
    setEditRecord(record)
    form.setFieldsValue(record)
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    try {
      const res = await readerApi.delete(id)
      if (res.code === 200) {
        message.success('删除成功')
        fetchData(current, pageSize, searchKeyword)
      }
    } catch (error) {
      console.error('删除失败:', error)
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editRecord && editRecord.id) {
        const res = await readerApi.update(editRecord.id, values)
        if (res.code === 200) {
          message.success('更新成功')
          setModalOpen(false)
          fetchData(current, pageSize, searchKeyword)
        }
      } else {
        const res = await readerApi.add(values)
        if (res.code === 200) {
          message.success('添加成功')
          setModalOpen(false)
          fetchData(current, pageSize, searchKeyword)
        }
      }
    } catch (error) {
      console.error('提交失败:', error)
    }
  }

  const handleSearch = () => {
    fetchData(1, pageSize, keyword)
  }

  const handleReset = () => {
    setKeyword('')
    fetchData(1, pageSize, '')
  }

  const columns: ColumnsType<Reader> = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone'
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true
    },
    {
      title: '地址',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Reader) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该读者吗？"
            onConfirm={() => handleDelete(record.id!)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Input
          placeholder="搜索姓名/手机号/邮箱"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ width: 300 }}
          prefix={<SearchOutlined />}
        />
        <Button type="primary" onClick={handleSearch}>
          搜索
        </Button>
        <Button onClick={handleReset}>重置</Button>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加读者
        </Button>
      </Space>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{
          current,
          pageSize,
          total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条`,
          onChange: (page, size) => fetchData(page, size, searchKeyword)
        }}
      />

      <Modal
        title={editRecord ? '编辑读者' : '添加读者'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="手机号"
            rules={[{ required: true, message: '请输入手机号' }]}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item
            name="email"
            label="邮箱"
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item
            name="address"
            label="地址"
          >
            <Input.TextArea placeholder="请输入地址" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Readers
