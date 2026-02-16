import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { clientService } from '../services/clientService';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
  'Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh',
];

export default function ClientForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      companyName: '', contactPerson: '', email: '', phone: '',
      gstin: '', pan: '', billingType: 'gst',
      address: { street: '', city: '', state: 'Maharashtra', pincode: '', country: 'India' },
    },
  });

  const watchBillingType = watch('billingType');

  useEffect(() => {
    if (isEdit) {
      clientService.getById(id).then((res) => reset(res.data.data)).catch(() => toast.error('Failed to load client'));
    }
  }, [id]);

  const onSubmit = async (data) => {
    try {
      if (isEdit) {
        await clientService.update(id, data);
        toast.success('Client updated');
      } else {
        await clientService.create(data);
        toast.success('Client created');
      }
      navigate('/clients');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save client');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{isEdit ? 'Edit Client' : 'New Client'}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Company Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Company Name *</label>
              <input {...register('companyName', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              {errors.companyName && <p className="text-red-500 text-xs mt-1">{errors.companyName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Contact Person *</label>
              <input {...register('contactPerson', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Email *</label>
              <input type="email" {...register('email', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Phone *</label>
              <input {...register('phone', { required: 'Required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Billing Type</label>
              <select {...register('billingType')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="gst">GST</option>
                <option value="non_gst">Non-GST</option>
              </select>
            </div>
            {watchBillingType === 'gst' && (
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">GSTIN</label>
                <input {...register('gstin')} maxLength={15} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm uppercase" placeholder="27AABCA1234F1Z5" />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">PAN</label>
              <input {...register('pan')} maxLength={10} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm uppercase" placeholder="AABCA1234F" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Address</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Street *</label>
              <input {...register('address.street', { required: true })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">City *</label>
              <input {...register('address.city', { required: true })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">State *</label>
              <select {...register('address.state', { required: true })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Pincode *</label>
              <input {...register('address.pincode', { required: true })} maxLength={6} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Country</label>
              <input {...register('address.country')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm">
            <Save size={16} /> {isSubmitting ? 'Saving...' : isEdit ? 'Update Client' : 'Create Client'}
          </button>
          <button type="button" onClick={() => navigate('/clients')} className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
        </div>
      </form>
    </div>
  );
}
