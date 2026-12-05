//import React, useState, useEffect dan type FormEvent
import React, { useEffect, useState, type FormEvent } from 'react';

// import icons
import { SaveAll, MoveLeft } from 'lucide-react';

// import layout 
import AppLayout from '../../../layouts/AppLayout';

// import react-router (navigate & params)
import { useNavigate, useParams } from 'react-router';

// hooks TanStack Query
import { usePermissionById } from '../../../hooks/admin/permission/usePermissionById';
import { usePermissionUpdate } from '../../../hooks/admin/permission/usePermissionUpdate';

// import toast dari react-hot-toast
import { toast } from 'react-hot-toast';

// interface untuk error validasi
interface ValidationErrors {
    [key: string]: string;
}

const PermissionEdit: React.FC = () => {
    
    // title
    document.title = "Edit Permission - GIS Kab.Donggala";
    
    // hook navigate
    const navigate = useNavigate();

    // ambil params id
    const { id } = useParams();

    // state form
    const [name, setName] = useState<string>('');

    // state error validasi
    const [errors, setErrors] = useState<ValidationErrors>({});

    // fetch detail permission
    const { data: permission, isLoading, isError } = usePermissionById(Number(id));

    //isi field form jika data permission sudah ada
    useEffect(() => {
        if (permission) {
            setName(permission.name);
        }
    }, [permission]);

    // init hook update
    const { mutate, isPending } = usePermissionUpdate();

    // submit handler
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setErrors({});

        mutate(
            {
                id: Number(id),
                name: name,
            },
            {
                onSuccess: () => {
                    // redirect ke index
                    navigate('/admin/permissions');

                    // notifikasi sukses
                    toast.success('Permission updated successfully!', {
                        position: 'top-right',
                        duration: 3000,
                    });
                },
                onError: (error: any) => {
                    // simpan error validasi (Laravel 422)
                    setErrors(error?.response?.data?.errors || {});
                },
            }
        );
    };

    return (
        <AppLayout>
            <div className="px-4 py-3 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Edit Permission</h1>
                        <p className="text-sm text-slate-600 italic">Form to update existing permission</p>
                    </div>
                </div>

                {/* Loading / Error state sederhana */}
                {isLoading && (
                    <div className="bg-white rounded-xl shadow p-6 text-sm text-slate-500">
                        Loading permission...
                    </div>
                )}

                {isError && !isLoading && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4">
                        Gagal memuat data permission.
                    </div>
                )}

                {!isLoading && !isError && (
                    <div className="bg-white rounded-xl shadow">
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Permission Name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter permission name"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Pesan error validasi (Laravel biasanya key 'name'; kamu sebelumnya pakai 'Name', ikutkan agar aman) */}
                            {(errors.name || errors.Name) && (
                                <div
                                    className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 mt-2 rounded-xl relative"
                                    role="alert"
                                >
                                    <span className="block sm:inline">
                                        {errors.name || errors.Name}
                                    </span>
                                </div>
                            )}

                            <div className="flex justify-start">
                                {/* Tombol kembali */}
                                <button
                                    type="button"
                                    className="px-4 py-2 flex items-center bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors duration-200 mr-2"
                                    onClick={() => window.history.back()}
                                >
                                    <MoveLeft className="mr-2" size={18} />
                                    Cancel
                                </button>

                                {/* Tombol simpan */}
                                <button
                                    type="submit"
                                    disabled={isPending}
                                    className="px-4 py-2 flex items-center bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200"
                                >
                                    <SaveAll className="mr-2" size={18} />
                                    {isPending ? 'Updating...' : 'Update'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </AppLayout>
    );
};

export default PermissionEdit;

