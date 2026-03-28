import { Head, useForm, router } from '@inertiajs/react';
import { 
    Plus, 
    MoreVertical, 
    Trash2, 
    Settings2, 
    Layers, 
    Clock, 
    ToggleLeft,
    CheckCircle2,
    XCircle,
    ChevronRight,
    Search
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Rule {
    id: number;
    app_id: number;
    channel_id: number;
    name: string;
    priority: number;
    cooldown_seconds: number | null;
    is_active: boolean;
    last_triggered_at: string | null;
    app: { name: string };
    channel: { name: string; type: string };
}

interface App { id: number; name: string; }
interface Channel { id: number; name: string; app_id: number; type: string; }

interface PageProps {
    rules: Rule[];
    apps: App[];
    channels: Channel[];
    flash?: { success?: string };
}

export default function RulesIndex({ rules, apps, channels, flash }: PageProps) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const { data, setData, post, processing, reset, errors } = useForm({
        app_id: '',
        channel_id: '',
        name: '',
        priority: 0,
        cooldown_seconds: 0,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/rules', {
            onSuccess: () => {
                setIsCreateOpen(false);
                reset();
            },
        });
    };

    const deleteRule = (id: number) => {
        if (confirm('Are you sure?')) {
            router.delete(`/rules/${id}`);
        }
    };

    return (
        <>
            <Head title="Routing Rules" />
            
            <div className="flex flex-col gap-6 p-4 md:p-8 h-full bg-neutral-50/30 dark:bg-black/20">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">Routing Rules</h1>
                        <p className="text-sm text-muted-foreground font-medium flex items-center gap-1.5">
                            <Layers className="h-3.5 w-3.5" />
                            Define how notifications are routed, prioritized, and throttled.
                        </p>
                    </div>
                    
                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-indigo-600 hover:bg-indigo-700 shadow-md">
                                <Plus className="mr-1.5 h-4 w-4" /> Create Rule
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={submit}>
                                <DialogHeader>
                                    <DialogTitle>Add Routing Rule</DialogTitle>
                                    <DialogDescription>
                                        Use wildcards (e.g. <code>user.*</code>) in the name to match multiple events.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label>Application</Label>
                                        <Select onValueChange={(val) => setData('app_id', val)}>
                                            <SelectTrigger><SelectValue placeholder="Select App" /></SelectTrigger>
                                            <SelectContent>
                                                {apps.map(app => (
                                                    <SelectItem key={app.id} value={app.id.toString()}>{app.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.app_id && <p className="text-[10px] text-rose-500">{errors.app_id}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Target Channel</Label>
                                        <Select onValueChange={(val) => setData('channel_id', val)}>
                                            <SelectTrigger><SelectValue placeholder="Select Channel" /></SelectTrigger>
                                            <SelectContent>
                                                {channels.filter(c => c.app_id.toString() === data.app_id).map(c => (
                                                    <SelectItem key={c.id} value={c.id.toString()}>{c.name} ({c.type})</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.channel_id && <p className="text-[10px] text-rose-500">{errors.channel_id}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="rname">Rule Name / Pattern</Label>
                                        <Input 
                                            id="rname" 
                                            placeholder="e.g. user.auth.*" 
                                            value={data.name} 
                                            onChange={e => setData('name', e.target.value)}
                                        />
                                        {errors.name && <p className="text-[10px] text-rose-500">{errors.name}</p>}
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <Label>Priority</Label>
                                            <Input type="number" value={data.priority} onChange={e => setData('priority', parseInt(e.target.value))} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label>Cooldown (sec)</Label>
                                            <Input type="number" value={data.cooldown_seconds} onChange={e => setData('cooldown_seconds', parseInt(e.target.value))} />
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                                    <Button type="submit" disabled={processing} className="bg-indigo-600 hover:bg-indigo-700">Save Rule</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="flex flex-col gap-4">
                    {rules.map((rule) => (
                        <Card key={rule.id} className="overflow-hidden border-sidebar-border/70 group hover:border-indigo-500/30 transition-all shadow-sm">
                            <CardContent className="p-0">
                                <div className="flex flex-col md:flex-row md:items-center">
                                    <div className="flex items-center gap-4 p-6 flex-1">
                                        <div className={`p-2.5 rounded-lg ${rule.is_active ? 'bg-indigo-50 text-indigo-600' : 'bg-neutral-100 text-neutral-400'}`}>
                                            <Settings2 className="h-5 w-5" />
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-neutral-900 dark:text-neutral-100">{rule.name}</h3>
                                                {rule.is_active ? 
                                                    <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 flex items-center gap-1 h-5 text-[10px]">
                                                        <CheckCircle2 className="h-3 w-3" /> Active
                                                    </Badge> :
                                                    <Badge variant="outline" className="text-neutral-400 flex items-center gap-1 h-5 text-[10px]">
                                                        <XCircle className="h-3 w-3" /> Paused
                                                    </Badge>
                                                }
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                                                <span className="flex items-center gap-1 text-indigo-600/80 dark:text-indigo-400/80">
                                                    {rule.app.name} <ChevronRight className="h-3 w-3" /> {rule.channel.name} 
                                                </span>
                                                <span>•</span>
                                                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {rule.cooldown_seconds || 0}s cooldown</span>
                                                <span>•</span>
                                                <span>Priority: {rule.priority}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="px-6 py-4 md:py-0 border-t md:border-t-0 md:border-l border-sidebar-border/50 flex items-center justify-between md:justify-end gap-6 min-w-[200px] bg-neutral-50/50 dark:bg-white/5">
                                        <div className="text-right">
                                            <p className="text-[10px] uppercase font-bold text-muted-foreground mb-0.5 tracking-tight">Last Triggered</p>
                                            <p className="text-xs font-mono">
                                                {rule.last_triggered_at ? new Date(rule.last_triggered_at).toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'}) : 'Never'}
                                            </p>
                                        </div>
                                        
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-neutral-900">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => router.get(`/rules/${rule.id}/edit`)}>Edit Rule</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => router.post(`/rules/${rule.id}/toggle`)}>
                                                    <ToggleLeft className="mr-2 h-4 w-4" /> {rule.is_active ? 'Deactivate' : 'Activate'}
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem onClick={() => deleteRule(rule.id)} className="text-rose-600 focus:text-rose-600">
                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete Rule
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                    {rules.length === 0 && (
                        <Card className="border-dashed py-16 flex flex-col items-center justify-center text-center bg-neutral-50/50">
                            <div className="p-4 rounded-full bg-white shadow-sm mb-4 border border-indigo-100">
                                <Layers className="h-8 w-8 text-neutral-300" />
                            </div>
                            <h3 className="font-semibold text-lg text-neutral-900 dark:text-neutral-100">No Routing Rules</h3>
                            <p className="text-muted-foreground text-sm max-w-sm px-6">Routing rules determine which channel is used for specific notification types and help with prioritization.</p>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
}

RulesIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Routing Rules', href: '/rules' },
    ],
};
