import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { taskService } from '../services/taskService';
import { projectService } from '../services/projectService';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function TaskForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      title: '', description: '', project: '', assignedTo: '',
      priority: 'medium', dueDate: '', estimatedHours: 0, tags: '',
    },
  });

  useEffect(() => {
    projectService.getAll().then((r) => setProjects(r.data.data || [])).catch(() => {});
    api.get('/employees').then((r) => {
      const emps = r.data.data || [];
      setUsers(emps.map((e) => ({ _id: e.user?._id || e.user, name: e.user?.name || e.employeeId })));
    }).catch(() => {});
    if (isEdit) {
      taskService.getById(id).then((r) => {
        const t = r.data.data;
        reset({
          title: t.title, description: t.description || '',
          project: t.project?._id || t.project,
          assignedTo: t.assignedTo?._id || t.assignedTo,
          priority: t.priority, dueDate: t.dueDate?.split('T')[0] || '',
          estimatedHours: t.estimatedHours || 0,
          tags: (t.tags || []).join(', '),
        });
      }).catch(() => toast.error('Failed to load task'));
    }
  }, [id]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        estimatedHours: Number(data.estimatedHours),
        tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      };
      if (isEdit) {
        await taskService.update(id, payload);
        toast.success('Task updated');
      } else {
        await taskService.create(payload);
        toast.success('Task created');
      }
      navigate('/tasks');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{isEdit ? 'Edit Task' : 'New Task'}</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Title *</label>
              <input {...register('title', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
              <textarea {...register('description')} rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Project *</label>
              <select {...register('project', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="">Select Project</option>
                {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Assign To *</label>
              <select {...register('assignedTo', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="">Select Assignee</option>
                {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Priority</label>
              <select {...register('priority')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Due Date *</label>
              <input type="date" {...register('dueDate', { required: true })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Estimated Hours</label>
              <input type="number" {...register('estimatedHours')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Tags (comma separated)</label>
              <input {...register('tags')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="frontend, bug, feature" />
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"><Save size={16} /> {isSubmitting ? 'Saving...' : 'Save Task'}</button>
          <button type="button" onClick={() => navigate('/tasks')} className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
        </div>
      </form>
    </div>
  );
}
