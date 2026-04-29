import { useState, useEffect } from 'react'
import { Table, Button, Input, Space, Modal, Form, InputNumber, Popconfirm, message, Tag } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { bookApi } from '../../api'
import type { Book } from '../../types'

const Books = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<Book[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editRecord, setEditRecord] = useState<Book | null>(null)
  const [form] = Form.useForm<Book>()

  const fetchData = async (page = 1, size = 10, kw = '') => {
    setLoading(true)
    try {
      const res = await bookApi.getPage(page, size, kw)
      if (res.code === 200) {
        setData(res.data.records)
        setTotal(res.data.total)
        setCurrent(page)
        setPageSize(size)
        setSearchKeyword(kw)
      }
    } catch (error) {
      console.error('获取图书列表失败:', error)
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

  const handleEdit = (record: Book) => {
    setEditRecord(record)
    form.setFieldsValue(record)
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    try {
      const res = await bookApi.delete(id)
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
        const res = await bookApi.update(editRecord.id, values)
        if (res.code === 200) {
          message.success('更新成功')
          setModalOpen(false)
          fetchData(current, pageSize, searchKeyword)
        }
      } else {
        const res = await bookApi.add(values)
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

  const columns: ColumnsType<Book> = [
    {
      title: '书名',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      ellipsis: true
    },
    {
      title: 'ISBN',
      dataIndex: 'isbn',
      key: 'isbn',
      ellipsis: true
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category'
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock'
    },
    {
      title: '可借',
      dataIndex: 'available',
      key: 'available',
      render: (available: number, record: Book) => {
        return (
          <Tag color={available > 0 ? 'green' : 'red'}>
            {available}
          </Tag>
        )
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Book) => (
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
            title="确定删除该图书吗？"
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
          placeholder="搜索书名/作者/ISBN"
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
          添加图书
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
        title={editRecord ? '编辑图书' : '添加图书'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        okText="确定"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
          <Form.Item
            name="title"
            label="书名"
            rules={[{ required: true, message: '请输入书名' }]}
          >
            <Input placeholder="请输入书名" />
          </Form.Item>
          <Form.Item
            name="author"
            label="作者"
            rules={[{ required: true, message: '请输入作者' }]}
          >
            <Input placeholder="请输入作者" />
          </Form.Item>
          <Form.Item
            name="isbn"
            label="ISBN"
          >
            <Input placeholder="请输入ISBN" />
          </Form.Item>
          <Form.Item
            name="category"
            label="分类"
          >
            <Input placeholder="请输入分类" />
          </Form.Item>
          <Form.Item
            name="stock"
            label="库存数量"
            rules={[{ required: true, message: '请输入库存数量' }]}
          >
            <InputNumber min={0} placeholder="请输入库存数量" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Books
