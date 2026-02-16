import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { invoiceService } from '../services/invoiceService';
import { clientService } from '../services/clientService';
import { Plus, Trash2, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const GST_RATES = [0, 5, 12, 18, 28];

export default function InvoiceForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [clients, setClients] = useState([]);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm({
    defaultValues: {
      invoiceType: 'gst',
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      client: '',
      items: [{ description: '', sacCode: '', quantity: 1, rate: 0, gstRate: 18 }],
      discount: 0,
      discountType: 'flat',
      notes: '',
      status: 'draft',
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const watchType = watch('invoiceType');
  const watchItems = watch('items');
  const watchDiscount = watch('discount');
  const watchDiscountType = watch('discountType');

  useEffect(() => {
    clientService.getAll().then((res) => setClients(res.data.data || [])).catch(() => {});
    if (isEdit) {
      invoiceService.getById(id).then((res) => {
        const inv = res.data.data;
        reset({
          invoiceType: inv.invoiceType,
          invoiceDate: inv.invoiceDate?.split('T')[0],
          dueDate: inv.dueDate?.split('T')[0],
          client: inv.client?._id || inv.client,
          items: inv.items || [],
          discount: inv.discount || 0,
          discountType: inv.discountType || 'flat',
          notes: inv.notes || '',
          status: inv.status,
        });
      }).catch(() => toast.error('Failed to load invoice'));
    }
  }, [id]);

  // Calculate totals
  const subTotal = (watchItems || []).reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0), 0);
  const totalTax = watchType === 'gst'
    ? (watchItems || []).reduce((sum, item) => {
        const amt = (Number(item.quantity) || 0) * (Number(item.rate) || 0);
        return sum + (amt * (Number(item.gstRate) || 0)) / 100;
      }, 0)
    : 0;
  const discountAmt = watchDiscountType === 'percentage' ? (subTotal * Number(watchDiscount || 0)) / 100 : Number(watchDiscount || 0);
  const grandTotal = subTotal + totalTax - discountAmt;

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const payload = {
        ...data,
        items: data.items.map((item) => ({
          ...item,
          quantity: Number(item.quantity),
          rate: Number(item.rate),
          gstRate: data.invoiceType === 'gst' ? Number(item.gstRate) : 0,
        })),
        discount: Number(data.discount),
      };
      if (isEdit) {
        await invoiceService.update(id, payload);
        toast.success('Invoice updated');
      } else {
        await invoiceService.create(payload);
        toast.success('Invoice created');
      }
      navigate('/invoices');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save invoice');
    } finally {
      setSaving(false);
    }
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        {isEdit ? 'Edit Invoice' : 'New Invoice'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Invoice Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Invoice Type</label>
              <select {...register('invoiceType')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="gst">GST Invoice</option>
                <option value="non_gst">Non-GST Invoice</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Client *</label>
              <select {...register('client', { required: 'Client is required' })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="">Select Client</option>
                {clients.map((c) => (
                  <option key={c._id} value={c._id}>{c.companyName}</option>
                ))}
              </select>
              {errors.client && <p className="text-red-500 text-xs mt-1">{errors.client.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Invoice Date *</label>
              <input type="date" {...register('invoiceDate', { required: true })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Due Date *</label>
              <input type="date" {...register('dueDate', { required: true })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-700">Items</h2>
            <button
              type="button"
              onClick={() => append({ description: '', sacCode: '', quantity: 1, rate: 0, gstRate: 18 })}
              className="flex items-center gap-1 text-blue-600 text-sm hover:text-blue-800"
            >
              <Plus size={16} /> Add Item
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left">Description *</th>
                  {watchType === 'gst' && <th className="px-3 py-2 text-left">SAC Code</th>}
                  <th className="px-3 py-2 text-right w-24">Qty *</th>
                  <th className="px-3 py-2 text-right w-32">Rate *</th>
                  {watchType === 'gst' && <th className="px-3 py-2 text-right w-24">GST %</th>}
                  <th className="px-3 py-2 text-right w-32">Amount</th>
                  <th className="px-3 py-2 w-10"></th>
                </tr>
              </thead>
              <tbody>
                {fields.map((field, idx) => {
                  const qty = Number(watchItems?.[idx]?.quantity) || 0;
                  const rate = Number(watchItems?.[idx]?.rate) || 0;
                  const amount = qty * rate;
                  return (
                    <tr key={field.id} className="border-b">
                      <td className="px-3 py-2">
                        <input {...register(`items.${idx}.description`, { required: true })} className="w-full border border-gray-300 rounded px-2 py-1 text-sm" placeholder="Service description" />
                      </td>
                      {watchType === 'gst' && (
                        <td className="px-3 py-2">
                          <input {...register(`items.${idx}.sacCode`)} className="w-full border border-gray-300 rounded px-2 py-1 text-sm" placeholder="998314" />
                        </td>
                      )}
                      <td className="px-3 py-2">
                        <input type="number" {...register(`items.${idx}.quantity`, { required: true, min: 1 })} className="w-full border border-gray-300 rounded px-2 py-1 text-sm text-right" />
                      </td>
                      <td className="px-3 py-2">
                        <input type="number" {...register(`items.${idx}.rate`, { required: true, min: 0 })} className="w-full border border-gray-300 rounded px-2 py-1 text-sm text-right" />
                      </td>
                      {watchType === 'gst' && (
                        <td className="px-3 py-2">
                          <select {...register(`items.${idx}.gstRate`)} className="w-full border border-gray-300 rounded px-2 py-1 text-sm">
                            {GST_RATES.map((r) => <option key={r} value={r}>{r}%</option>)}
                          </select>
                        </td>
                      )}
                      <td className="px-3 py-2 text-right font-medium">{fmt(amount)}</td>
                      <td className="px-3 py-2">
                        {fields.length > 1 && (
                          <button type="button" onClick={() => remove(idx)} className="text-red-500 hover:text-red-700">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totals & Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Notes</h2>
            <textarea {...register('notes')} rows={4} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Additional notes or terms..." />
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-600 mb-1">Status</label>
              <select {...register('status')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option value="draft">Draft</option>
                <option value="unpaid">Unpaid</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Sub Total</span>
                <span className="font-medium">{fmt(subTotal)}</span>
              </div>
              {watchType === 'gst' && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Tax (GST)</span>
                  <span className="font-medium">{fmt(totalTax)}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Discount</span>
                <input type="number" {...register('discount')} className="w-20 border border-gray-300 rounded px-2 py-1 text-sm text-right" />
                <select {...register('discountType')} className="border border-gray-300 rounded px-2 py-1 text-sm">
                  <option value="flat">₹ Flat</option>
                  <option value="percentage">%</option>
                </select>
                <span className="ml-auto font-medium text-sm">-{fmt(discountAmt)}</span>
              </div>
              <hr />
              <div className="flex justify-between text-lg font-bold">
                <span>Grand Total</span>
                <span className="text-blue-600">{fmt(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
          >
            <Save size={16} /> {saving ? 'Saving...' : isEdit ? 'Update Invoice' : 'Create Invoice'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/invoices')}
            className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
