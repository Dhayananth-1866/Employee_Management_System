import { useState, useEffect, FormEvent } from 'react';
import { Plus, Building2, Users, Edit, Trash2, Save, X } from 'lucide-react';
import { DashboardLayout } from '../components/layout';
import { Card, CardTitle, Button, Input, Avatar, EmptyState, ConfirmModal } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { supabase } from '../lib/supabase';
import type { Department, Employee } from '../types';

export default function DepartmentsPage() {
  const { isAdmin } = useAuth();
  const { addToast } = useToast();

  const [departments, setDepartments] = useState<(Department & { employee_count?: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [departmentToDelete, setDepartmentToDelete] = useState<Department | null>(null);
  const [saving, setSaving] = useState(false);

  const [newDepartment, setNewDepartment] = useState({ name: '', description: '' });
  const [editData, setEditData] = useState({ name: '', description: '' });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setLoading(true);

    const { data: deptData } = await supabase.from('departments').select('*').order('name');

    if (deptData) {
      const deptsWithCount = await Promise.all(
        deptData.map(async dept => {
          const { count } = await supabase
            .from('employees')
            .select('id', { count: 'exact', head: true })
            .eq('department_id', dept.id);

          return { ...dept, employee_count: count || 0 };
        })
      );

      setDepartments(deptsWithCount);
    }

    setLoading(false);
  };

  const handleAddDepartment = async (e: FormEvent) => {
    e.preventDefault();

    if (!newDepartment.name.trim()) {
      addToast('error', 'Department name is required');
      return;
    }

    setSaving(true);

    const { error } = await supabase.from('departments').insert({
      name: newDepartment.name.trim(),
      description: newDepartment.description.trim() || null,
    });

    if (error) {
      addToast('error', error.message || 'Failed to add department');
    } else {
      addToast('success', 'Department added successfully');
      setNewDepartment({ name: '', description: '' });
      fetchDepartments();
    }

    setSaving(false);
  };

  const handleEditDepartment = async (id: string) => {
    if (!editData.name.trim()) {
      addToast('error', 'Department name is required');
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from('departments')
      .update({
        name: editData.name.trim(),
        description: editData.description.trim() || null,
      })
      .eq('id', id);

    if (error) {
      addToast('error', error.message || 'Failed to update department');
    } else {
      addToast('success', 'Department updated successfully');
      setEditingId(null);
      fetchDepartments();
    }

    setSaving(false);
  };

  const handleDelete = async () => {
    if (!departmentToDelete) return;

    setSaving(true);

    const { error } = await supabase.from('departments').delete().eq('id', departmentToDelete.id);

    if (error) {
      addToast('error', error.message || 'Failed to delete department');
    } else {
      addToast('success', 'Department deleted successfully');
      fetchDepartments();
    }

    setSaving(false);
    setDeleteModalOpen(false);
    setDepartmentToDelete(null);
  };

  const startEditing = (dept: Department) => {
    setEditingId(dept.id);
    setEditData({ name: dept.name, description: dept.description || '' });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditData({ name: '', description: '' });
  };

  if (!isAdmin) {
    return (
      <DashboardLayout title="Departments">
        <Card>
          <EmptyState
            icon={<Building2 className="w-8 h-8" />}
            title="Access Denied"
            description="You don't have permission to manage departments"
          />
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Departments">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-secondary-900 dark:text-white">Departments</h2>
          <p className="text-secondary-500 dark:text-secondary-400 mt-1">
            Manage company departments and their settings
          </p>
        </div>
      </div>

      <Card className="mb-6">
        <CardTitle className="mb-4">Add New Department</CardTitle>
        <form onSubmit={handleAddDepartment} className="flex flex-col sm:flex-row gap-4">
          <Input
            value={newDepartment.name}
            onChange={e => setNewDepartment(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Department name"
            disabled={saving}
            className="flex-1"
          />
          <Input
            value={newDepartment.description}
            onChange={e => setNewDepartment(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Description (optional)"
            disabled={saving}
            className="flex-1 sm:flex-2"
          />
          <Button type="submit" variant="primary" icon={<Plus className="w-4 h-4" />} loading={saving}>
            Add Department
          </Button>
        </form>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : departments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map(dept => (
            <Card key={dept.id} padding="lg">
              {editingId === dept.id ? (
                <div className="space-y-3">
                  <Input
                    value={editData.name}
                    onChange={e => setEditData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Department name"
                    disabled={saving}
                  />
                  <Input
                    value={editData.description}
                    onChange={e => setEditData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Description"
                    disabled={saving}
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<Save className="w-4 h-4" />}
                      onClick={() => handleEditDepartment(dept.id)}
                      loading={saving}
                    >
                      Save
                    </Button>
                    <Button variant="secondary" size="sm" onClick={cancelEditing} disabled={saving}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-secondary-900 dark:text-white text-lg">
                          {dept.name}
                        </h3>
                        <p className="text-sm text-secondary-500 dark:text-secondary-400">
                          {dept.description || 'No description'}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => startEditing(dept)}
                        className="p-2 rounded-lg text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setDepartmentToDelete(dept);
                          setDeleteModalOpen(true);
                        }}
                        className="p-2 rounded-lg text-secondary-400 hover:text-error-500 hover:bg-error-50 dark:hover:bg-error-900/20 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-secondary-600 dark:text-secondary-300">
                    <Users className="w-4 h-4" />
                    <span className="text-sm">{dept.employee_count || 0} employees</span>
                  </div>
                </>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={<Building2 className="w-8 h-8" />}
            title="No departments yet"
            description="Add your first department to get started"
          />
        </Card>
      )}

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setDepartmentToDelete(null);
        }}
        onConfirm={handleDelete}
        title="Delete Department"
        message={`Are you sure you want to delete "${departmentToDelete?.name}"? Employees in this department will be unassigned.`}
        confirmText="Delete"
        variant="danger"
      />
    </DashboardLayout>
  );
}
