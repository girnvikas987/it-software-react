import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { employeeService } from '../services/employeeService';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const DEPARTMENTS = ['Development', 'Design', 'QA', 'PM', 'HR', 'Sales', 'Other'];

export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [users, setUsers] = useState([]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      user: '', employeeId: '', department: 'Development', designation: '',
      joinDate: new Date().toISOString().split('T')[0], salary: 0,
      bankDetails: { accountNo: '', ifsc: '', bankName: '' },
      pan: '', aadhaar: '',
      emergencyContact: { name: '', phone: '' },
      status: 'active',
    },
  });

  useEffect(() => {
    // Fetch all users for dropdown
    api.get('/auth/me').then(() => {
      // Simple approach: use register endpoint later or list users
    }).catch(() => {});

    if (isEdit) {
      employeeService.getById(id).then((r) => {
        const e = r.data.data;
        reset({
          user: e.user?._id || e.user,
          employeeId: e.employeeId, department: e.department, designation: e.designation,
          joinDate: e.joinDate?.split('T')[0], salary: e.salary,
          bankDetails: e.bankDetails || { accountNo: '', ifsc: '', bankName: '' },
          pan: e.pan || '', aadhaar: e.aadhaar || '',
          emergencyContact: e.emergencyContact || { name: '', phone: '' },
          status: e.status,
        });
      }).catch(() => toast.error('Failed to load employee'));
    }
  }, [id]);

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, salary: Number(data.salary) };
      if (isEdit) {
        await employeeService.update(id, payload);
        toast.success('Employee updated');
      } else {
        await employeeService.create(payload);
        toast.success('Employee created');
      }
      navigate('/employees');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{isEdit ? 'Edit Employee' : 'New Employee'}</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Basic Info</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {!isEdit && (
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">User Account ID *</label>
                <input {...register('user', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="User ObjectId from Users collection" />
                {errors.user && <p className="text-red-500 text-xs mt-1">{errors.user.message}</p>}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Employee ID *</label>
              <input {...register('employeeId', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="EMP-001" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Department *</label>
              <select {...register('department', { required: true })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Designation *</label>
              <input {...register('designation', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Senior Developer" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Join Date *</label>
              <input type="date" {...register('joinDate', { required: true })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Salary (INR) *</label>
              <input type="number" {...register('salary', { required: true })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Status</label>
              <select {...register('status')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="active">Active</option>
                <option value="on_leave">On Leave</option>
                <option value="resigned">Resigned</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Bank & Documents</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-600 mb-1">Bank Account No</label><input {...register('bankDetails.accountNo')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" /></div>
            <div><label className="block text-sm font-medium text-gray-600 mb-1">IFSC Code</label><input {...register('bankDetails.ifsc')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" /></div>
            <div><label className="block text-sm font-medium text-gray-600 mb-1">Bank Name</label><input {...register('bankDetails.bankName')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" /></div>
            <div><label className="block text-sm font-medium text-gray-600 mb-1">PAN</label><input {...register('pan')} maxLength={10} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm uppercase" /></div>
            <div><label className="block text-sm font-medium text-gray-600 mb-1">Aadhaar</label><input {...register('aadhaar')} maxLength={12} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" /></div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Emergency Contact</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-600 mb-1">Name</label><input {...register('emergencyContact.name')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" /></div>
            <div><label className="block text-sm font-medium text-gray-600 mb-1">Phone</label><input {...register('emergencyContact.phone')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" /></div>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"><Save size={16} /> {isSubmitting ? 'Saving...' : 'Save Employee'}</button>
          <button type="button" onClick={() => navigate('/employees')} className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
        </div>
      </form>
    </div>
  );
}
