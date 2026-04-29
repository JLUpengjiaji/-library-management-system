import { useState, useEffect } from 'react'
import { Table, Button, Space, Modal, Form, Select, Tag, Popconfirm, message, InputNumber } from 'antd'
import { PlusOutlined, RollbackOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { recordApi, readerApi, bookApi } from '../../api'
import type { BorrowRecord, Reader, Book, BorrowRequest } from '../../types'

const Records = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<BorrowRecord[]>([])
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [statusFilter, setStatusFilter] = useState<number | undefined>(undefined)
  const [modalOpen, setModalOpen] = useState(false)
  const [readers, setReaders] = useState<Reader[]>([])
  const [availableBooks, setAvailableBooks] = useState<Book[]>([])
  const [form] = Form.useForm<BorrowRequest>()

  const fetchData = async (page = 1, size = 10, status?: number) => {
    setLoading(true)
    try {
      const res = await recordApi.getPage(page, size, undefined, status)
      if (res.code === 200) {
        setData(res.data.records)
        setTotal(res.data.total)
        setCurrent(page)
        setPageSize(size)
        setStatusFilter(status)
      }
    } catch (error) {
      console.error('获取借阅记录失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchReaders = async () => {
    try {
      const res = await readerApi.getAll()
      if (res.code === 200) {
        setReaders(res.data)
      }
    } catch (error) {
      console.error('获取读者列表失败:', error)
    }
  }

  const fetchAvailableBooks = async () => {
    try {
      const res = await bookApi.getAvailable()
      if (res.code === 200) {
        setAvailableBooks(res.data)
      }
    } catch (error) {
      console.error('获取可借图书失败:', error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAdd = () => {
    fetchReaders()
    fetchAvailableBooks()
    form.resetFields()
    form.setFieldsValue({ borrowDays: 30 })
    setModalOpen(true)
  }

  const handleReturn = async (recordId: number) => {
    try {
      const res = await recordApi.returnBook(recordId)
      if (res.code === 200) {
        message.success('归还成功')
        fetchData(current, pageSize, statusFilter)
      }
    } catch (error) {
      console.error('归还失败:', error)
    }
  }

  const handleBorrow = async () => {
    try {
      const values = await form.validateFields()
      const res = await recordApi.borrow(values)
      if (res.code === 200) {
        message.success('借阅成功')
        setModalOpen(false)
        fetchData(current, pageSize, statusFilter)
      }
    } catch (error) {
      console.error('借阅失败:', error)
    }
  }

  const columns: ColumnsType<BorrowRecord> = [
    {
      title: '读者姓名',
      dataIndex: 'readerName',
      key: 'readerName'
    },
    {
      title: '图书名称',
      dataIndex: 'bookTitle',
      key: 'bookTitle',
      ellipsis: true
    },
    {
      title: '作者',
      dataIndex: 'bookAuthor',
      key: 'bookAuthor',
      ellipsis: true
    },
    {
      title: 'ISBN',
      dataIndex: 'bookIsbn',
      key: 'bookIsbn',
      ellipsis: true
    },
    {
      title: '借阅日期',
      dataIndex: 'borrowDate',
      key: 'borrowDate'
    },
    {
      title: '应还日期',
      dataIndex: 'dueDate',
      key: 'dueDate'
    },
    {
      title: '归还日期',
      dataIndex: 'returnDate',
      key: 'returnDate',
      render: (text: string) => text || '-'
    },
    {
      title: '状态',
      dataIndex: 'statusText',
      key: 'status',
      render: (text: string, record: BorrowRecord) => (
        <Tag color={record.status === 0 ? 'orange' : 'green'}>
          {text}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: BorrowRecord) => (
        <Space>
          {record.status === 0 && (
            <Popconfirm
              title="确定归还该图书吗？"
              onConfirm={() => handleReturn(record.id!)}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="link"
                size="small"
                icon={<RollbackOutlined />}
              >
                归还
              </Button>
            </Popconfirm>
          )}
        </Space>
      )
    }
  ]

  const readerOptions = readers.map(r => ({
    label: r.name + ' (' + r.phone + ')',
    value: r.id
  }))

  const bookOptions = availableBooks.map(b => ({
    label: b.title + ' (可借: ' + b.available + ')',
    value: b.id
  }))

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Select
          placeholder="筛选状态"
          style={{ width: 150 }}
          allowClear
          value={statusFilter}
          onChange={(value) => fetchData(1, pageSize, value)}
          options={[
            { label: '借阅中', value: 0 },
            { label: '已归还', value: 1 }
          ]}
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          借书登记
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
          onChange: (page, size) => fetchData(page, size, statusFilter)
        }}
      />

      <Modal
        title="借书登记"
        open={modalOpen}
        onOk={handleBorrow}
        onCancel={() => setModalOpen(false)}
        okText="确定借阅"
        cancelText="取消"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
          <Form.Item
            name="readerId"
            label="选择读者"
            rules={[{ required: true, message: '请选择读者' }]}
          >
            <Select
              placeholder="请选择读者"
              showSearch
              optionFilterProp="label"
              options={readerOptions}
            />
          </Form.Item>
          <Form.Item
            name="bookId"
            label="选择图书"
            rules={[{ required: true, message: '请选择图书' }]}
          >
            <Select
              placeholder="请选择图书（仅显示可借图书）"
              showSearch
              optionFilterProp="label"
              options={bookOptions}
            />
          </Form.Item>
          <Form.Item
            name="borrowDays"
            label="借阅天数"
            rules={[{ required: true, message: '请输入借阅天数' }]}
          >
            <InputNumber min={1} max={365} style={{ width: '100%' }} placeholder="默认30天" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Records
