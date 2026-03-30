import { Head, useForm, router } from '@inertiajs/react';
import {
    Plus,
    MoreVertical,
    Trash2,
    Radio,
    Mail,
    MessageSquare,
    Zap,
    ExternalLink,
    ShieldCheck,
    AlertCircle,
    Loader2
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
import { Textarea } from "@/components/ui/textarea";

interface Channel {
    id: number;
    app_id: number;
    type: 'sms' | 'email' | 'slack';
    display_name: string;
    config_encrypted: any;
    is_active: boolean;
    app: {
        name: string;
    };
}

interface App {
    id: number;
    name: string;
}

interface PageProps {
    channels: Channel[];
    apps: App[];
    flash?: {
        success?: string;
    };
}

export default function ChannelsIndex({ channels, apps, flash }: PageProps) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isTestOpen, setIsTestOpen] = useState(false);
    const [testingChannel, setTestingChannel] = useState<Channel | null>(null);

    const { data, setData, post, processing, reset, errors } = useForm({
        app_id: '',
        type: 'email',
        display_name: '',
        config_encrypted: {} as Record<string, string>,
    });

    const handleConfigChange = (key: string, value: string) => {
        setData('config_encrypted', {
            ...data.config_encrypted,
            [key]: value
        });
    };

    const { data: testData, setData: setTestData, post: postTest, processing: testing } = useForm({
        recipient: '',
        message: 'This is a test notification from Antigravity.',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/channels', {
            onSuccess: () => {
                setIsCreateOpen(false);
                reset();
            },
        });
    };

    const runTest = (e: React.FormEvent) => {
        e.preventDefault();
        if (!testingChannel) return;
        postTest(`/channels/${testingChannel.id}/test`, {
            onSuccess: () => {
                setIsTestOpen(false);
                setTestingChannel(null);
            },
        });
    };

    const deleteChannel = (id: number) => {
        if (confirm('Are you sure you want to delete this channel?')) {
            router.delete(`/channels/${id}`);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'sms': return <Radio className="h-4 w-4" />;
            case 'email': return <Mail className="h-4 w-4" />;
            case 'slack': return <MessageSquare className="h-4 w-4" />;
            default: return <Radio className="h-4 w-4" />;
        }
    };

    return (
        <>
            <Head title="Channels" />

            <div className="flex flex-col gap-6 p-4 md:p-8 h-full bg-neutral-50/30 dark:bg-black/20">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Channels</h1>
                        <p className="text-sm text-muted-foreground">Configure your delivery endpoints (Twilio, SendGrid, Slack, etc).</p>
                    </div>

                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-indigo-600 hover:bg-indigo-700">
                                <Plus className="mr-2 h-4 w-4" /> Add Channel
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                            <form onSubmit={submit}>
                                <DialogHeader>
                                    <DialogTitle>Add Notification Channel</DialogTitle>
                                    <DialogDescription>
                                        Connect a new delivery provider to one of your applications.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label>Application</Label>
                                        <Select onValueChange={(val) => setData('app_id', val)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select an application" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {apps.map(app => (
                                                    <SelectItem key={app.id} value={app.id.toString()}>{app.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.app_id && <p className="text-xs text-rose-500">{errors.app_id}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Channel Type</Label>
                                        <Select value={data.type} onValueChange={(val: any) => setData('type', val)}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="email">Email (SendGrid)</SelectItem>
                                                <SelectItem value="sms">SMS (Twilio)</SelectItem>
                                                <SelectItem value="slack">Slack Webhook</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="cname">Display Name</Label>
                                        <Input
                                            id="cname"
                                            placeholder="e.g. Primary Email Provider"
                                            value={data.display_name}
                                            onChange={e => setData('display_name', e.target.value)}
                                        />
                                        {errors.display_name && <p className="text-xs text-rose-500">{errors.display_name}</p>}
                                    </div>
                                    <div className="space-y-4 border-t pt-4 mt-2">
                                        <Label className="text-indigo-600 font-bold uppercase text-[10px] tracking-wider">Provider Configuration</Label>

                                        {data.type === 'slack' && (
                                            <div className="grid gap-2">
                                                <Label htmlFor="webhook">Webhook URL</Label>
                                                <Input
                                                    id="webhook"
                                                    placeholder="https://hooks.slack.com/services/..."
                                                    value={data.config_encrypted.webhook_url || ''}
                                                    onChange={e => handleConfigChange('webhook_url', e.target.value)}
                                                />
                                            </div>
                                        )}

                                        {data.type === 'email' && (
                                            <>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="apikey">SendGrid API Key</Label>
                                                    <Input
                                                        id="apikey"
                                                        type="password"
                                                        placeholder="SG.xxxx"
                                                        value={data.config_encrypted.api_key || ''}
                                                        onChange={e => handleConfigChange('api_key', e.target.value)}
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="from_e">From Email</Label>
                                                    <Input
                                                        id="from_e"
                                                        placeholder="notifications@yourdomain.com"
                                                        value={data.config_encrypted.from_email || ''}
                                                        onChange={e => handleConfigChange('from_email', e.target.value)}
                                                    />
                                                </div>
                                            </>
                                        )}

                                        {data.type === 'sms' && (
                                            <>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="sid">Twilio SID</Label>
                                                    <Input
                                                        id="sid"
                                                        placeholder="ACxxxx"
                                                        value={data.config_encrypted.sid || ''}
                                                        onChange={e => handleConfigChange('sid', e.target.value)}
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="token">Twilio Token</Label>
                                                    <Input
                                                        id="token"
                                                        type="password"
                                                        value={data.config_encrypted.token || ''}
                                                        onChange={e => handleConfigChange('token', e.target.value)}
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="from_n">From Number</Label>
                                                    <Input
                                                        id="from_n"
                                                        placeholder="+123456789"
                                                        value={data.config_encrypted.from_number || ''}
                                                        onChange={e => handleConfigChange('from_number', e.target.value)}
                                                    />
                                                </div>
                                            </>
                                        )}
                                        {errors.config_encrypted && <p className="text-xs text-rose-500">{errors.config_encrypted}</p>}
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
                    <Card className="bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 border-l-4">
                        <CardContent className="p-4 flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-medium text-sm">
                            <ShieldCheck className="h-5 w-5" />
                            {flash.success}
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-6">
                    {channels.map((channel) => (
                        <Card key={channel.id} className="overflow-hidden border-sidebar-border/70 hover:border-indigo-500/30 transition-all dark:bg-neutral-900/40 group">
                            <CardContent className="p-0">
                                <div className="flex flex-col md:flex-row md:items-center p-6 gap-6">
                                    <div className={`p-4 rounded-xl ${getTypeColor(channel.type)} bg-opacity-10 hidden md:block`}>
                                        {getIcon(channel.type)}
                                    </div>

                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-lg">{channel.display_name}</h3>
                                            <Badge variant={channel.is_active ? 'default' : 'secondary'} className={channel.is_active ? 'bg-emerald-500 hover:bg-emerald-600' : ''}>
                                                {channel.is_active ? 'Active' : 'Inactive'}
                                            </Badge>
                                            <Badge variant="outline" className="text-[10px] uppercase">{channel.app.name}</Badge>
                                        </div>
                                        <p className="text-sm text-muted-foreground">Provider: <span className="capitalize">{channel.type}</span></p>
                                    </div>

                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                                            onClick={() => {
                                                setTestingChannel(channel);
                                                setIsTestOpen(true);
                                            }}
                                        >
                                            <Zap className="h-3 w-3" /> Test
                                        </Button>

                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Channel Actions</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => router.get(`/channels/${channel.id}/edit`)}>
                                                    <ExternalLink className="mr-2 h-4 w-4" /> Edit Configuration
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem onClick={() => deleteChannel(channel.id)} className="text-rose-600 focus:text-rose-600">
                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete Channel
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                    {channels.length === 0 && (
                        <Card className="border-dashed p-12 flex flex-col items-center justify-center text-center bg-neutral-50/50">
                            <Radio className="h-8 w-8 text-neutral-300 mb-4" />
                            <h3 className="font-semibold text-lg">No Channels Configured</h3>
                            <p className="text-muted-foreground text-sm max-w-sm">Connect your notification providers (Twilio, Mailgun, etc.) to start sending.</p>
                        </Card>
                    )}
                </div>
            </div>

            {/* Test Channel Modal */}
            <Dialog open={isTestOpen} onOpenChange={setIsTestOpen}>
                <DialogContent>
                    <form onSubmit={runTest}>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Zap className="h-5 w-5 text-indigo-500 fill-indigo-500" />
                                Test {testingChannel?.type.toUpperCase()} Channel
                            </DialogTitle>
                            <DialogDescription>
                                This will send a real notification using <strong>{testingChannel?.name}</strong>.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="recipient">Recipient</Label>
                                <Input
                                    id="recipient"
                                    placeholder={testingChannel?.type === 'email' ? 'user@example.com' : '+123456789'}
                                    value={testData.recipient}
                                    onChange={e => setTestData('recipient', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="tmsg">Test Message</Label>
                                <Textarea
                                    id="tmsg"
                                    value={testData.message}
                                    onChange={e => setTestData('message', e.target.value)}
                                    rows={3}
                                />
                            </div>
                            <div className="flex items-start gap-2 p-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900">
                                <AlertCircle className="h-4 w-4 text-indigo-500 mt-0.5 shrink-0" />
                                <p className="text-[10px] text-indigo-700 dark:text-indigo-400 leading-relaxed italic">
                                    Testing uses your real provider API and contributes to your monthly quota. A Trace ID will be generated for monitoring.
                                </p>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsTestOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={testing} className="bg-indigo-600 hover:bg-indigo-700 min-w-[100px]">
                                {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send Test'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

const getTypeColor = (type: string) => {
    switch (type) {
        case 'sms': return 'text-sky-500 bg-sky-500';
        case 'email': return 'text-amber-500 bg-amber-500';
        case 'slack': return 'text-purple-500 bg-purple-500';
        default: return 'text-neutral-500 bg-neutral-500';
    }
};

ChannelsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Channels', href: '/channels' },
    ],
};
