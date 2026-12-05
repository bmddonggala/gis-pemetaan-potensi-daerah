// import react, useState, useEffect dari react
import React, { useEffect, useState } from "react";

// import icon dari lucide-react
import { Plus, Pencil, Trash2 } from "lucide-react";

// import Link & useSearchParams dari react-router
import { Link, useSearchParams } from "react-router";

// import hasAnyPermission dari utils
import hasAnyPermission from "../../../utils/permissions";

// import AppLayout
import AppLayout from "../../../layouts/AppLayout";

// import hooks maps (server pagination + search)
import { useMaps } from "../../../hooks/admin/map/useMaps";

// import component Table
import TableEmptyRow from "../../../components/General/TableEmptyRow";

// import component Pagination
import Pagination from "../../../components/General/Pagination";

// import component Loading
import Loading from "../../../components/General/Loading";

// import component Error
import Error from "../../../components/General/Error";

// import useMapDelete hook
import { useMapDelete } from "../../../hooks/admin/map/useMapDelete";

// import query client TanStack Query
import { useQueryClient } from "@tanstack/react-query";

// import toast dari react-hot-toast
import toast from "react-hot-toast";

const Maps: React.FC = () => {
    // title
    document.title = "Maps - GIS Kab.Donggala";

    // Ambil query string dari URL
    const [searchParams, setSearchParams] = useSearchParams();

    // Ambil query 'search' dan 'page' dari URL
    const initialSearch = searchParams.get("search") || "";
    const initialPage = parseInt(searchParams.get("page") || "1", 10);

    // State untuk search dan page
    const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
    const [submittedSearch, setSubmittedSearch] = useState<string>(initialSearch);
    const [page, setPage] = useState<number>(initialPage);

    // Ambil data maps dari hook (server pagination + search)
    const { data, isLoading, isError } = useMaps({ page, search: submittedSearch });

    // Update query string di URL saat search atau page berubah
    useEffect(() => {
        const params: Record<string, string> = {};
        if (submittedSearch) params.search = submittedSearch;
        if (page > 1) params.page = String(page);
        setSearchParams(params);
    }, [submittedSearch, page]);

    // TanStack Query client
    const queryClient = useQueryClient();

    // Hook delete map
    const { mutate, isPending } = useMapDelete();

    // Hapus map
    const handleDelete = (id: number) => {
        if (confirm("Are you sure you want to delete this map?")) {
            mutate(id, {
                onSuccess: () => {
                    // refresh list (samakan key dengan yang dipakai di useMaps)
                    queryClient.invalidateQueries({ queryKey: ["maps"] });
                    // balik ke halaman 1 (opsional)
                    setPage(1);
                    // toast sukses
                    toast.success("Map deleted successfully!", {
                        position: "top-right",
                        duration: 3000,
                    });
                },
                onError: (error: any) => {
                    alert(`Failed to delete map: ${error?.message || "Unknown error"}`);
                },
            });
        }
    };

    return (
        <AppLayout>
            <div className="px-4 py-3 sm:px-6 lg:px-8">
                {/* Header Actions */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Maps</h1>
                        <p className="text-sm text-slate-600 italic">Manage maps (Point / LineString / Polygon).</p>
                    </div>
                </div>

                {/* Toolbar: Search + Add */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-xs">
                        <input
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    setPage(1);
                                    setSubmittedSearch(searchTerm);
                                }
                            }}
                            placeholder="Search maps..."
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/30"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        {hasAnyPermission(["maps-create"]) && (
                            <Link
                                to="/admin/maps/create"
                                className="inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Add New Map
                            </Link>
                        )}
                    </div>
                </div>

                {/* Loading State */}
                {isLoading && <Loading />}

                {/* Error State */}
                {isError && <Error />}

                {/* Success State */}
                {!isLoading && !isError && (
                    <>
                        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                            <table className="min-w-full text-sm">
                                <thead>
                                    <tr className="text-left text-slate-500 border-b border-slate-200">
                                        <th className="py-3 px-4">Image</th>
                                        <th className="py-3 px-4">Name</th>
                                        <th className="py-3 px-4">Category</th>
                                        <th className="py-3 px-4">Created At</th>
                                        <th className="py-3 px-4">Status</th>
                                        <th className="py-3 px-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="align-top">
                                    {data?.data && data.data.length > 0 ? (
                                        data.data.map((mapItem: any) => (
                                            <tr key={mapItem.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {mapItem.image ? (
                                                        <img
                                                            src={`${import.meta.env.VITE_BASE_URL}/uploads/maps/${mapItem.image}`}
                                                            alt={mapItem.name}
                                                            className="w-20 h-14 object-cover rounded-xl p-2 bg-blue-50"
                                                        />
                                                    ) : (
                                                        <div className="h-10 w-10 rounded bg-gray-200 flex items-center justify-center text-gray-400">
                                                            N/A
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-800">
                                                    {mapItem.name}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                                                    {mapItem.category ? mapItem.category.name : "Uncategorized"}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                                                    {new Date(mapItem.created_at).toLocaleDateString("id-ID", {
                                                        day: "2-digit",
                                                        month: "long",
                                                        year: "numeric",
                                                    })}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {mapItem.status === "active" ? (
                                                        <span className="inline-flex rounded-full bg-green-100 px-2 text-xs font-semibold leading-5 text-green-800">
                                                            Active
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex rounded-full bg-gray-100 px-2 text-xs font-semibold leading-5 text-gray-800">
                                                            Inactive
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <div className="flex justify-end space-x-3">
                                                        {hasAnyPermission(["maps-edit"]) && (
                                                            <a
                                                                href={`/admin/maps/edit/${mapItem.id}`}
                                                                className="text-blue-500 hover:text-blue-700 p-1.5 rounded-full hover:bg-blue-50 transition-colors"
                                                                title="Edit"
                                                            >
                                                                <Pencil size={18} />
                                                            </a>
                                                        )}

                                                        {hasAnyPermission(["maps-delete"]) && (
                                                            <button 
                                                                onClick={() => handleDelete(mapItem.id)}
                                                                disabled={isPending}
                                                                className="text-red-500 hover:text-red-700 p-1.5 rounded-full hover:bg-red-50 transition-colors"
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <TableEmptyRow
                                            colSpan={5}
                                            text="No Maps Found"
                                            subText={searchTerm ? "Try with Other Keywords" : "Add New Map"}
                                        />
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {data?.data && data.data.length > 0 && (
                            <div className="px-6 pb-5 border-t border-gray-100 bg-gray-100">
                                <Pagination
                                    currentPage={data.current_page}
                                    totalPages={data.last_page}
                                    onPageChange={(newPage) => setPage(newPage)}
                                    position="right"
                                    maxVisiblePages={5}
                                />
                            </div>
                        )}
                    </>
                )}
            </div>
        </AppLayout>
    );
};

export default Maps;
