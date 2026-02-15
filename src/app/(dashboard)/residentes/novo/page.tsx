import { ResidentForm } from '@/components/resident/resident-form';

export default function NewResidentPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Novo Residente</h1>
                <p className="text-muted-foreground">Preencha os dados abaixo para cadastrar um novo residente.</p>
            </div>
            <div className="border p-6 rounded-lg bg-white dark:bg-slate-950">
                <ResidentForm />
            </div>
        </div>
    );
}
