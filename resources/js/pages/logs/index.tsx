import { Head, router } from '@inertiajs/react';
import { 
    Search, 
    Filter, 
    ChevronLeft, 
    ChevronRight, 
    Clock, 
    CheckCircle2, 
    XCircle, 
    AlertCircle,
    RotateCcw,
    ExternalLink,
    Hash
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from "@/components/ui/table";
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from "@/components/ui/select";

interface Log {
    id: number;
    trace_id: string;
    app_id: number;
    channel_type: string | null;
    event_type: string;
    recipient_masked: string;
    status: string;
    failure_reason: string | null;
    latency_ms: number | null;
    created_at: string;
    app: { name: string };
    channel: { name: string } | null;
}

interface PageProps {
    logs: {
        data: Log[];
        links: any[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        search?: string;
        status?: string;
    };
}

export default function LogsIndex({ logs, filters }: PageProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (search !== (filters.search || '')) {
                performSearch();
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const performSearch = (newStatus?: string) => {
        router.get('/logs', { 
            search: search, 
            status: newStatus || (status === 'all' ? '' : status) 
        }, { 
            preserveState: true,
            replace: true 
        });
    };

    const handleStatusChange = (val: string) => {
        setStatus(val);
        performSearch(val === 'all' ? '' : val);
    };

    return (
        <>
            <Head title="Notification Logs" />
            
            <div className="flex flex-col gap-6 p-4 md:p-8 h-full bg-neutral-50/30 dark:bg-black/20 font-sans">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Notification Logs</h1>
                        <p className="text-sm text-muted-foreground">Audit trail for all notifications dispatched through the platform.</p>
                    </div>
                </div>

                <Card className="border-sidebar-border/70 shadow-sm overflow-hidden">
                    <CardHeader className="bg-white dark:bg-neutral-900 border-b border-sidebar-border/50 py-4">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input 
                                    placeholder="Search Trace ID, Recipient, or Event..." 
                                    className="pl-9 bg-neutral-50/50 dark:bg-black/20 border-sidebar-border/60"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Select value={status} onValueChange={handleStatusChange}>
                                    <SelectTrigger className="w-[180px] bg-neutral-50/50 dark:bg-black/20 border-sidebar-border/60">
                                        <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                                        <SelectValue placeholder="All Statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="sent">Sent</SelectItem>
                                        <SelectItem value="failed">Failed</SelectItem>
                                        <SelectItem value="queued">Queued</SelectItem>
                                        <SelectItem value="processing">Processing</SelectItem>
                                        <SelectItem value="suppressed">Suppressed</SelectItem>
                                        <SelectItem value="deduplicated">Duplicate</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button variant="ghost" size="icon" onClick={() => { setSearch(''); setStatus('all'); router.get('/logs'); }}>
                                    <RotateCcw className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-neutral-50/50 dark:bg-white/5">
                                <TableRow>
                                    <TableHead className="w-[120px] font-bold">Status</TableHead>
                                    <TableHead className="font-bold">Tracing</TableHead>
                                    <TableHead className="font-bold">Application</TableHead>
                                    <TableHead className="font-bold">Recipient</TableHead>
                                    <TableHead className="font-bold">Provider</TableHead>
                                    <TableHead className="text-right font-bold">Created At</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {logs.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                                            No logs found matching your criteria.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    logs.data.map((log) => (
                                        <TableRow key={log.id} className="group hover:bg-neutral-50/80 dark:hover:bg-white/5 transition-colors cursor-pointer" onClick={() => router.get(`/logs/${log.id}`)}>
                                            <TableCell>
                                                <Badge className={`${getStatusColor(log.status)} bg-opacity-10 border-none shadow-none flex items-center w-fit gap-1 text-[10px] uppercase font-bold px-2.5 py-0.5`}>
                                                    {getStatusIcon(log.status)}
                                                    {log.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-semibold truncate max-w-[150px]">{log.event_type}</span>
                                                    <span className="text-[10px] font-mono text-muted-foreground group-hover:text-indigo-500 transition-colors uppercase tracking-tight">{log.trace_id.slice(0, 13)}...</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-xs font-medium px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">{log.app.name}</span>
                                            </TableCell>
                                            <TableCell className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                                {log.recipient_masked}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1.5 text-xs">
                                                    <span className="capitalize">{log.channel_type || 'Auto'}</span>
                                                    {log.latency_ms && <span className="text-[10px] text-muted-foreground">({log.latency_ms}ms)</span>}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-sm font-medium">{new Date(log.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                                                    <span className="text-[10px] text-muted-foreground">{new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <ExternalLink className="h-4 w-4 text-neutral-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                    
                    {/* Pagination */}
                    {logs.last_page > 1 && (
                        <div className="flex items-center justify-between p-4 border-t border-sidebar-border/50 bg-neutral-50/30 dark:bg-black/10">
                            <span className="text-xs text-muted-foreground font-medium">
                                Showing <span className="text-neutral-900 dark:text-neutral-100">{logs.total}</span> total notifications
                            </span>
                            <div className="flex items-center gap-2">
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    className="h-8 w-8" 
                                    disabled={logs.current_page === 1}
                                    onClick={() => router.get(logs.links[0].url)}
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <span className="text-xs font-bold px-2">Page {logs.current_page} of {logs.last_page}</span>
                                <Button 
                                    variant="outline" 
                                    size="icon" 
                                    className="h-8 w-8" 
                                    disabled={logs.current_page === logs.last_page}
                                    onClick={() => router.get(logs.links[logs.links.length - 1].url)}
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </>
    );
}

const getStatusColor = (status: string) => {
    switch (status) {
        case 'sent': return 'text-emerald-600 bg-emerald-500';
        case 'failed': return 'text-rose-600 bg-rose-500';
        case 'processing': case 'queued': return 'text-blue-600 bg-blue-500';
        case 'deduplicated': return 'text-amber-600 bg-amber-500';
        case 'suppressed': return 'text-neutral-600 bg-neutral-500';
        default: return 'text-neutral-600 bg-neutral-500';
    }
};

const getStatusIcon = (status: string) => {
    switch (status) {
        case 'sent': return <CheckCircle2 className="h-3 w-3" />;
        case 'failed': return <XCircle className="h-3 w-3" />;
        case 'deduplicated': return <Hash className="h-3 w-3" />;
        default: return <Clock className="h-3 w-3" />;
    }
};

LogsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Deliveries', href: '/logs' },
    ],
};
