import { Head, useForm, router } from '@inertiajs/react';
import { 
    Plus, 
    MoreVertical, 
    RefreshCcw, 
    Trash2, 
    ShieldCheck, 
    Activity, 
    Settings,
    Copy,
    Check,
    Radio
} from 'lucide-react';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuLabel, 
    DropdownMenuSeparator, 
    DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
    Dialog, 
    DialogContent, 
    DialogDescription, 
    DialogFooter, 
    DialogHeader, 
    DialogTitle, 
    DialogTrigger 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface App {
    id: number;
    name: string;
    api_key_prefix: string;
    timezone: string;
    is_active: boolean;
    channels_count: number;
    rules_count: number;
    monthly_quota_used: number;
    created_at: string;
}

interface PageProps {
    apps: App[];
    flash?: {
        success?: string;
    };
}

export default function AppsIndex({ apps, flash }: PageProps) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const { data, setData, post, processing, reset, errors } = useForm({
        name: '',
        timezone: 'UTC',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/apps', {
            onSuccess: () => {
                setIsCreateOpen(false);
                reset();
            },
        });
    };

    const rotateKey = (id: number) => {
        if (confirm('Are you sure? This will immediately invalidate the current API key.')) {
            router.post(`/apps/${id}/rotate-key`);
        }
    };

    const deleteApp = (id: number) => {
        if (confirm('Are you sure you want to delete this application? This action cannot be undone.')) {
            router.delete(`/apps/${id}`);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedKey(text);
        setTimeout(() => setCopiedKey(null), 2000);
    };

    return (
        <>
            <Head title="Applications" />
            
            <div className="flex flex-col gap-6 p-4 md:p-8 h-full bg-neutral-50/30 dark:bg-black/20">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Applications</h1>
                        <p className="text-sm text-muted-foreground">Manage your API credentials and notification environments.</p>
                    </div>
                    
                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-indigo-600 hover:bg-indigo-700">
                                <Plus className="mr-2 h-4 w-4" /> New Application
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={submit}>
                                <DialogHeader>
                                    <DialogTitle>Create Application</DialogTitle>
                                    <DialogDescription>
                                        Each application has its own set of channels, rules, and API keys.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">App Name</Label>
                                        <Input 
                                            id="name" 
                                            placeholder="e.g. Production Backend" 
                                            value={data.name} 
                                            onChange={e => setData('name', e.target.value)}
                                        />
                                        {errors.name && <p className="text-xs text-rose-500">{errors.name}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="timezone">Timezone</Label>
                                        <Input 
                                            id="timezone" 
                                            value={data.timezone} 
                                            onChange={e => setData('timezone', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                                    <Button type="submit" disabled={processing} className="bg-indigo-600 hover:bg-indigo-700">Create</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {flash?.success && (
                    <Card className="bg-indigo-50 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-900 border-l-4">
                        <CardContent className="p-4 flex flex-col gap-3">
                            <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-medium">
                                <ShieldCheck className="h-5 w-5" />
                                {flash.success.includes('API Key') ? 'Key Generated Successfully' : 'Success'}
                            </div>
                            {flash.success.includes('Key: ') && (
                                <div className="flex items-center gap-2 p-3 bg-white dark:bg-black/40 rounded border border-indigo-100 dark:border-indigo-900 shadow-inner group transition-all">
                                    <code className="text-sm font-mono flex-1 text-indigo-900 dark:text-indigo-100">{flash.success.split(': ')[1]}</code>
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-8 w-8 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/40"
                                        onClick={() => copyToClipboard(flash.success!.split(': ')[1])}
                                    >
                                        {copiedKey ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                    </Button>
                                </div>
                            )}
                            <p className="text-xs text-indigo-600/80 dark:text-indigo-400/80 italic">Make sure to copy your API key now. You won't be able to see it again!</p>
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                    {apps.map((app) => (
                        <Card key={app.id} className="group overflow-hidden border-sidebar-border/70 hover:border-indigo-500/50 transition-all hover:shadow-lg dark:bg-neutral-900/40">
                            <CardHeader className="flex flex-row items-start justify-between pb-2">
                                <div className="space-y-1">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        {app.name}
                                        {!app.is_active && <Badge variant="secondary">Inactive</Badge>}
                                    </CardTitle>
                                    <CardDescription className="font-mono text-[10px] uppercase tracking-wider">
                                        ID: {app.id} • {app.timezone}
                                    </CardDescription>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                        <DropdownMenuItem onClick={() => router.get(`/apps/${app.id}/edit`)}>
                                            <Settings className="mr-2 h-4 w-4" /> Edit Settings
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => rotateKey(app.id)} className="text-amber-600 focus:text-amber-600">
                                            <RefreshCcw className="mr-2 h-4 w-4" /> Rotate Key
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={() => deleteApp(app.id)} className="text-rose-600 focus:text-rose-600">
                                            <Trash2 className="mr-2 h-4 w-4" /> Delete App
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-4 mt-2">
                                    <div className="flex flex-col gap-1 p-3 rounded-lg bg-neutral-100/50 dark:bg-white/5">
                                        <span className="text-[10px] font-medium text-muted-foreground uppercase flex items-center gap-1">
                                            <Radio className="h-3 w-3" /> Channels
                                        </span>
                                        <span className="text-xl font-bold">{app.channels_count}</span>
                                    </div>
                                    <div className="flex flex-col gap-1 p-3 rounded-lg bg-neutral-100/50 dark:bg-white/5">
                                        <span className="text-[10px] font-medium text-muted-foreground uppercase flex items-center gap-1">
                                            <Activity className="h-3 w-3" /> Rules
                                        </span>
                                        <span className="text-xl font-bold">{app.rules_count}</span>
                                    </div>
                                </div>
                                
                                <div className="mt-6 flex flex-col gap-2">
                                    <div className="flex items-center justify-between text-[11px] mb-1">
                                        <span className="text-muted-foreground font-medium uppercase">API Credentials</span>
                                        <span className="font-mono text-indigo-600 dark:text-indigo-400">{app.api_key_prefix}</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-neutral-100 dark:bg-white/5 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-indigo-500 rounded-full transition-all" 
                                            style={{ width: `${Math.min(100, (app.monthly_quota_used / 10000) * 100)}%` }}
                                        />
                                    </div>
                                    <span className="text-[10px] text-muted-foreground self-end">
                                        {app.monthly_quota_used} / 10,000 requests used
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                    
                    {apps.length === 0 && (
                        <Card className="col-span-full border-dashed p-12 flex flex-col items-center justify-center text-center bg-neutral-50/50">
                            <Plus className="h-8 w-8 text-neutral-300 mb-4" />
                            <h3 className="font-semibold text-lg">No Apps Yet</h3>
                            <p className="text-muted-foreground text-sm max-w-sm">Create your first application to start generating API keys and sending notifications.</p>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
}

AppsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Applications', href: '/apps' },
    ],
};
