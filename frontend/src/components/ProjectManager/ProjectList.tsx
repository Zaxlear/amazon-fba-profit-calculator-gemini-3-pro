import React, { useEffect, useState } from 'react';
import { Drawer, List, Button, Space, Tag, Popconfirm } from 'antd';
import { DeleteOutlined, BranchesOutlined } from '@ant-design/icons';
import { projectApi } from '../../services/projectApi';
import type { ProjectResponse } from '../../services/projectApi';

interface ProjectListProps {
    open: boolean;
    onClose: () => void;
    onLoad: (data: any) => void;
    onBranch: (parentId: number) => void;
}

const ProjectList: React.FC<ProjectListProps> = ({ open, onClose, onLoad, onBranch }) => {
    const [projects, setProjects] = useState<ProjectResponse[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const data = await projectApi.getAll();
            setProjects(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            fetchProjects();
        }
    }, [open]);

    const handleDelete = async (id: number) => {
        await projectApi.delete(id);
        fetchProjects();
    };

    // Sort by branch_path to show tree-like structure
    const sortedProjects = [...projects].sort((a, b) => a.branch_path.localeCompare(b.branch_path));

    return (
        <Drawer
            title="项目列表"
            open={open}
            onClose={onClose}
            width={500}
        >
            <List
                loading={loading}
                dataSource={sortedProjects}
                renderItem={(item) => (
                    <List.Item
                        actions={[
                            <Button type="link" size="small" onClick={() => {
                                onLoad(item.data);
                                onClose();
                            }}>加载</Button>,
                            <Button type="text" size="small" icon={<BranchesOutlined />} onClick={() => onBranch(item.id)}>分支</Button>,
                            <Popconfirm title="确定删除?" onConfirm={() => handleDelete(item.id)}>
                                <Button type="text" danger size="small" icon={<DeleteOutlined />} />
                            </Popconfirm>
                        ]}
                    >
                        <List.Item.Meta
                            title={
                                <Space>
                                    <Tag color="blue">{item.branch_path}</Tag>
                                    {item.name}
                                </Space>
                            }
                            description={item.description || "无描述"}
                        />
                    </List.Item>
                )}
            />
        </Drawer>
    );
};

export default ProjectList;
