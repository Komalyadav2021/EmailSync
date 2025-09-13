import React, { useState } from "react";
import {
  Card,
  Typography,
  Button,
  List,
  Tag,
  Space,
  Popconfirm,
} from "antd";
import {
  PlusOutlined,
  MailOutlined,
  EditOutlined,
  DeleteOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import PageHeader from "../../components/common/PageHeader";
import AddAccountModal from "../../components/forms/AddAccountModal";
import EditAccountModal from "../../components/forms/EditAccountModal";
import { useEmail } from "../../contexts/email/EmailContext";

const { Title, Text } = Typography;

const EmailAccounts = () => {
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const {
    emailAccounts,
    isLoading,
    deleteEmailAccount,
    testConnection,
    testingConnections,
    connectionTestResults,
    clearConnectionTestResult,
  } = useEmail();

  const handleAddAccount = () => setIsAddModalVisible(true);

  const handleEditAccount = (account) => {
    setSelectedAccount(account);
    setIsEditModalVisible(true);
  };

  const handleEditCancel = () => {
    setSelectedAccount(null);
    setIsEditModalVisible(false);
  };

  const handleDeleteAccount = async (accountId) => {
    try {
      await deleteEmailAccount(accountId);
    } catch (error) {
      console.error("Failed to delete account:", error);
    }
  };

  const handleTestConnection = async (accountId) => {
    try {
      await testConnection(accountId);
      setTimeout(() => {
        clearConnectionTestResult(accountId);
      }, 5000);
    } catch (error) {
      console.error("Failed to test connection:", error);
    }
  };

  const getStatusTag = (account) => {
    const accountId = account._id || account.id;
    const isTesting = testingConnections[accountId];
    const testResult = connectionTestResults[accountId];

    if (isTesting) {
      return (
        <Tag color="blue" icon={<SyncOutlined spin />}>
          Testing...
        </Tag>
      );
    }

    if (testResult) {
      return testResult.success ? (
        <Tag color="green" icon={<CheckCircleOutlined />}>
          Test Successful
        </Tag>
      ) : (
        <Tag color="red" icon={<ExclamationCircleOutlined />}>
          Test Failed
        </Tag>
      );
    }

    switch (account.connectionStatus) {
      case "connected":
        return (
          <Tag color="green" icon={<CheckCircleOutlined />}>
            Connected
          </Tag>
        );
      case "failed":
        return (
          <Tag color="red" icon={<ExclamationCircleOutlined />}>
            Failed
          </Tag>
        );
      default:
        return <Tag color="default">Unknown</Tag>;
    }
  };

  return (
    <div className="container my-4">
      <PageHeader
        title="Email Accounts"
        subtitle="Manage your email account connections"
        extra={[
          <Button
            key="add"
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddAccount}
          >
            Add Account
          </Button>,
        ]}
      />

      {emailAccounts && emailAccounts.length > 0 ? (
        <Card className="shadow-sm border-0">
          <List
            dataSource={emailAccounts}
            loading={isLoading}
            renderItem={(account) => (
              <List.Item
                className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center"
                actions={[
                  <div
                    key="actions"
                    className="d-flex flex-wrap gap-2 accountActions"
                  >
                    <Button
                      key="test"
                      type="link"
                      icon={<SyncOutlined />}
                      loading={testingConnections[account._id || account.id]}
                      disabled={testingConnections[account._id || account.id]}
                      onClick={() => {
                        const accountId = account._id || account.id;
                        if (!accountId) return;
                        handleTestConnection(accountId);
                      }}
                    >
                      {testingConnections[account._id || account.id]
                        ? "Testing..."
                        : "Test"}
                    </Button>
                    <Button
                      key="edit"
                      type="link"
                      icon={<EditOutlined />}
                      onClick={() => handleEditAccount(account)}
                    >
                      Edit
                    </Button>
                    <Popconfirm
                      key="delete"
                      title="Are you sure you want to delete this account?"
                      onConfirm={() =>
                        handleDeleteAccount(account._id || account.id)
                      }
                      okText="Yes"
                      cancelText="No"
                    >
                      <Button type="link" danger icon={<DeleteOutlined />}>
                        Delete
                      </Button>
                    </Popconfirm>
                  </div>,
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <MailOutlined
                      style={{ fontSize: "24px", color: "#1890ff" }}
                    />
                  }
                  title={
                    <Space>
                      <span>{account.name}</span>
                      {getStatusTag(account)}
                    </Space>
                  }
                  description={
                    <div className="text-muted small">
                      <div>{account.email}</div>
                      <div>
                        {account.imapConfig?.host}:{account.imapConfig?.port}{" "}
                        {account.imapConfig?.secure ? "(SSL)" : "(No SSL)"}
                      </div>
                      {account.lastConnectionTest && (
                        <div>
                          Last tested:{" "}
                          {new Date(
                            account.lastConnectionTest
                          ).toLocaleString()}
                        </div>
                      )}
                      {connectionTestResults[account._id || account.id] && (
                        <div
                          className={`mt-1 fw-bold ${
                            connectionTestResults[account._id || account.id]
                              .success
                              ? "text-success"
                              : "text-danger"
                          }`}
                        >
                          {connectionTestResults[account._id || account.id]
                            .success
                            ? "✅ Connection test successful!"
                            : `❌ ${
                                connectionTestResults[account._id || account.id]
                                  .error || "Connection test failed"
                              }`}
                        </div>
                      )}
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </Card>
      ) : (
        <Card className="text-center p-5 bg-dark bg-opacity-75 text-light shadow-lg">
          <div className="mx-auto" style={{ maxWidth: "600px" }}>
            <MailOutlined className="mb-3" style={{ fontSize: "64px", color: "#00e0ff" }} />
            <Title level={3} className="text-light">
              Email Accounts Management
            </Title>
            <Text type="secondary" className="d-block mb-3">
              This page will allow you to:
            </Text>
            <ul className="text-start mx-auto" style={{ maxWidth: "400px" }}>
              <li>Add new email accounts (IMAP connections)</li>
              <li>Test account connections</li>
              <li>Manage sync settings</li>
              <li>View sync status and history</li>
              <li>Configure authentication methods (OAuth2, PLAIN, LOGIN)</li>
            </ul>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddAccount}
            >
              Get Started
            </Button>
          </div>
        </Card>
      )}

      <AddAccountModal
        visible={isAddModalVisible}
        onCancel={() => setIsAddModalVisible(false)}
        onSuccess={() => {}}
      />

      <EditAccountModal
        visible={isEditModalVisible}
        onCancel={handleEditCancel}
        onSuccess={() => {}}
        account={selectedAccount}
      />
    </div>
  );
};

export default EmailAccounts;
