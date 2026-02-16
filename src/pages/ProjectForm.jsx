import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { projectService } from '../services/projectService';
import { clientService } from '../services/clientService';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function ProjectForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [clients, setClients] = useState([]);
  const [users, setUsers] = useState([]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      name: '', description: '', client: '', projectManager: '',
      startDate: new Date().toISOString().split('T')[0], endDate: '',
      budget: 0, priority: 'medium', status: 'planning', technologies: '',
    },
  });

  useEffect(() => {
    clientService.getAll().then((r) => setClients(r.data.data || [])).catch(() => {});
    api.get('/employees').then((r) => {
      const emps = r.data.data || [];
      setUsers(emps.map((e) => ({ _id: e.user?._id || e.user, name: e.user?.name || e.employeeId })));
    }).catch(() => {});
    if (isEdit) {
      projectService.getById(id).then((r) => {
        const p = r.data.data;
        reset({
          name: p.name, description: p.description || '',
          client: p.client?._id || p.client,
          projectManager: p.projectManager?._id || p.projectManager,
          startDate: p.startDate?.split('T')[0], endDate: p.endDate?.split('T')[0] || '',
          budget: p.budget || 0, priority: p.priority, status: p.status,
          technologies: (p.technologies || []).join(', '),
        });
      }).catch(() => toast.error('Failed to load project'));
    }
  }, [id]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        budget: Number(data.budget),
        technologies: data.technologies ? data.technologies.split(',').map((t) => t.trim()).filter(Boolean) : [],
      };
      if (isEdit) {
        await projectService.update(id, payload);
        toast.success('Project updated');
      } else {
        await projectService.create(payload);
        toast.success('Project created');
      }
      navigate('/projects');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{isEdit ? 'Edit Project' : 'New Project'}</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Project Name *</label>
              <input {...register('name', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
              <textarea {...register('description')} rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Client *</label>
              <select {...register('client', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="">Select Client</option>
                {clients.map((c) => <option key={c._id} value={c._id}>{c.companyName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Project Manager *</label>
              <select {...register('projectManager', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="">Select Manager</option>
                {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Start Date *</label>
              <input type="date" {...register('startDate', { required: true })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">End Date</label>
              <input type="date" {...register('endDate')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Budget (INR)</label>
              <input type="number" {...register('budget')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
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
              <label className="block text-sm font-medium text-gray-600 mb-1">Status</label>
              <select {...register('status')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Technologies (comma separated)</label>
              <input {...register('technologies')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="React, Node.js, MongoDB" />
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"><Save size={16} /> {isSubmitting ? 'Saving...' : 'Save Project'}</button>
          <button type="button" onClick={() => navigate('/projects')} className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
        </div>
      </form>
    </div>
  );
}
