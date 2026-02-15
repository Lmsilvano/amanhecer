import { getResidentById } from '@/modules/resident/services';
import { ResidentForm } from '@/components/resident/resident-form';

export default async function EditResidentPage(props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    const resident = await getResidentById(params.id);

    if (!resident) {
        return <div>Residente não encontrado</div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Editar Residente</h1>
            </div>
            <div className="border p-6 rounded-lg bg-white dark:bg-slate-950">
                <ResidentForm initialData={resident} isEdit />
            </div>
        </div>
    );
}
