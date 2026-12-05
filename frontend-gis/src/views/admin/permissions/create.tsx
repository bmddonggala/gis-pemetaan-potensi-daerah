//import React, useState dan type FormEvent
import React, { useState, type FormEvent } from 'react';

// import icons
import { SaveAll, MoveLeft } from 'lucide-react';

// import layout 
import AppLayout from '../../../layouts/AppLayout'

//import useNavigate dari react-router
import { useNavigate } from 'react-router';

//import usePermissionCreate hook
import { usePermissionCreate } from '../../../hooks/admin/permission/usePermissionCreate';

// import toast dari react-hot-toast
import { toast } from 'react-hot-toast';

//interface untuk error validasi
interface ValidationErrors {
    [key: string]: string;
}

const PermissionCreate: React.FC = () => {

    //title
    document.title = "Create Permission - GIS Kab.Donggala";

    //hook useNavigate
    const navigate = useNavigate();

    //state untuk menyimpan data permission
    const [name, setName] = useState<string>('');

    //state untuk menyimpan error validasi
    const [errors, setErrors] = useState<ValidationErrors>({});

    // Inisialisasi hook usePermissionCreate
    const { mutate, isPending } = usePermissionCreate();

    //function untuk handle submit form
    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        mutate({
            name: name,
        }, {
            onSuccess: () => {

                // redirect ke halaman permissions setelah berhasil
                navigate('/admin/permissions');

                // notifikasi sukses
                toast.success('Permission created successfully!', {
                    position: 'top-right',
                    duration: 3000,
                });
            },
            onError: (error: any) => {
                // simpan error validasi jika ada
                setErrors(error.response?.data?.errors || {});
            }
        });
    }

    return (
        <AppLayout>
            <div className="px-4 py-3 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Create Permission</h1>
                        <p className="text-sm text-slate-600 italic">Form to create new permission</p>
                    </div>
                </div>

                {/* Form untuk membuat permission */}
                <div className="bg-white rounded-xl shadow">
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Permission Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter permission name"
                                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Menampilkan pesan error validasi */}
                        {errors.Name && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 mt-2 rounded-xl relative" role="alert">
                                <span className="block sm:inline">{errors.Name}</span>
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
                                {isPending ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    )
}

export default PermissionCreate;
