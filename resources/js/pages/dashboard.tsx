import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { 
    Send, 
    XCircle, 
    Clock, 
    Zap,
    ArrowUpRight,
    Search
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Notification {
    id: number;
    trace_id: string;
    event_type: string;
    recipient_masked: string;
    status: string;
    created_at: string;
    app?: {
        name: string;
    };
}

interface Stats {
    total_sent: number;
    total_failed: number;
    total_queued: number;
    success_rate: number;
}

interface PageProps {
    stats: Stats;
    recentNotifications: Notification[];
}

export default function Dashboard({ stats, recentNotifications }: PageProps) {
    return (
        <>
            <Head title="Dashboard" />
            
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4 md:p-8">
                {/* Stat Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-sidebar-border/70 shadow-sm transition-all hover:shadow-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Sent</CardTitle>
                            <Send className="h-4 w-4 text-emerald-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_sent.toLocaleString()}</div>
                            <p className="text-xs text-muted-foreground">+2.1% from last month</p>
                        </CardContent>
                    </Card>

                    <Card className="border-sidebar-border/70 shadow-sm transition-all hover:shadow-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Failed</CardTitle>
                            <XCircle className="h-4 w-4 text-rose-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_failed.toLocaleString()}</div>
                            <p className="text-xs text-muted-foreground mr-1">-12% from last week</p>
                        </CardContent>
                    </Card>

                    <Card className="border-sidebar-border/70 shadow-sm transition-all hover:shadow-md">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Queued</CardTitle>
                            <Clock className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_queued.toLocaleString()}</div>
                            <p className="text-xs text-muted-foreground">Currently processing</p>
                        </CardContent>
                    </Card>

                    <Card className="border-sidebar-border/70 shadow-sm transition-all hover:shadow-md border-r-4 border-r-indigo-500">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                            <Zap className="h-4 w-4 text-amber-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{stats.success_rate}%</div>
                            <p className="text-xs text-muted-foreground">Average across all apps</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Dashboard Main Content */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 mt-2">
                    {/* Live Activity Feed */}
                    <Card className="lg:col-span-4 border-sidebar-border/70 h-full overflow-hidden">
                        <CardHeader className="flex flex-row items-center">
                            <div className="grid gap-1">
                                <CardTitle>Live Activity</CardTitle>
                                <CardDescription>Real-time notification events across your platform.</CardDescription>
                            </div>
                            <button className="ml-auto flex items-center gap-1 text-sm text-indigo-600 hover:underline">
                                View all <ArrowUpRight className="h-4 w-4" />
                            </button>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="flex flex-col">
                                {recentNotifications.length === 0 ? (
                                    <div className="p-8 text-center text-muted-foreground">No recent activity detected.</div>
                                ) : (
                                    recentNotifications.map((notif, i) => (
                                        <div key={notif.id} className={`flex items-center gap-4 px-6 py-4 ${i !== recentNotifications.length - 1 ? 'border-b border-sidebar-border/30' : ''} hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors`}>
                                            <div className={`p-2 rounded-full ${getStatusColor(notif.status)} bg-opacity-10`}>
                                                {getStatusIcon(notif.status)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-0.5">
                                                    <p className="text-sm font-semibold truncate capitalize">{notif.event_type.replace(/[\._]/g, ' ')}</p>
                                                    <span className="text-[10px] text-muted-foreground font-mono">{notif.trace_id.slice(0, 8)}</span>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <p className="text-xs text-muted-foreground truncate">{notif.recipient_masked} • {notif.app?.name}</p>
                                                    <span className="text-[10px] text-muted-foreground">{new Date(notif.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Stats / Apps Overview placeholder */}
                    <Card className="lg:col-span-3 border-sidebar-border/70 border-dashed bg-transparent shadow-none bg-neutral-50/50 dark:bg-neutral-900/10">
                        <CardContent className="p-12 flex flex-col items-center justify-center h-full text-center">
                            <div className="p-4 rounded-full bg-white dark:bg-neutral-800 shadow-sm mb-4">
                                <Search className="h-8 w-8 text-neutral-400" />
                            </div>
                            <h3 className="font-semibold text-lg mb-1">Start Tracking</h3>
                            <p className="text-sm text-muted-foreground mb-6 max-w-xs">Enter a Trace ID to inspect a specific notification's delivery timeline.</p>
                            <div className="relative w-full max-w-sm">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <input 
                                    className="w-full pl-9 pr-4 py-2 text-sm rounded-md border border-sidebar-border bg-white dark:bg-neutral-950 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    placeholder="Search Trace ID..."
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

const getStatusColor = (status: string) => {
    switch (status) {
        case 'sent': return 'text-emerald-500 bg-emerald-500';
        case 'failed': return 'text-rose-500 bg-rose-500';
        case 'processing': case 'queued': return 'text-blue-500 bg-blue-500';
        default: return 'text-neutral-500 bg-neutral-500';
    }
};

const getStatusIcon = (status: string) => {
    switch (status) {
        case 'sent': return <ArrowUpRight className="h-4 w-4" />;
        case 'failed': return <XCircle className="h-4 w-4" />;
        default: return <Clock className="h-4 w-4" />;
    }
};

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
