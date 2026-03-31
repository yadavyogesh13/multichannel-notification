import { Head, useForm, Link } from '@inertiajs/react';
import { ChevronLeft, Save, Radio, Mail, MessageSquare, ShieldCheck, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

interface Channel {
    id: number;
    app_id: number;
    type: 'sms' | 'email' | 'slack';
    display_name: string;
    config_encrypted: any;
    is_active: boolean;
}

interface App {
    id: number;
    name: string;
}

interface PageProps {
    channel: Channel;
    apps: App[];
}

export default function ChannelEdit({ channel, apps }: PageProps) {
    const { data, setData, put, processing, errors } = useForm({
        app_id: channel.app_id.toString(),
        display_name: channel.display_name,
        config_encrypted: channel.config_encrypted || {},
        is_active: channel.is_active,
    });

    const handleConfigChange = (key: string, value: string) => {
        setData('config_encrypted', {
            ...data.config_encrypted,
            [key]: value
        });
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/channels/${channel.id}`);
    };

    return (
        <>
            <Head title={`Edit ${channel.display_name}`} />
            
            <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-6 flex flex-col min-h-screen">
                <div className="flex flex-col gap-2">
                    <Link href="/channels" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-indigo-600 transition-colors group w-fit">
                        <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" /> Back to Channels
                    </Link>

                    <div className="flex items-center justify-between">
                        <h1 className="text-3xl font-bold tracking-tight">Edit Channel</h1>
                        <div className={`p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600`}>
                            {channel.type === 'sms' ? <Radio /> : channel.type === 'email' ? <Mail /> : <MessageSquare />}
                        </div>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <Card className="border-sidebar-border shadow-sm">
                        <CardHeader>
                            <CardTitle>Basic Configuration</CardTitle>
                            <CardDescription>Update the display name and application link.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="cname">Display Name</Label>
                                <Input id="cname" value={data.display_name} onChange={e => setData('display_name', e.target.value)} />
                                {errors.display_name && <p className="text-xs text-rose-500">{errors.display_name}</p>}
                            </div>

                            <div className="grid gap-2">
                                <Label>Link to Application</Label>
                                <Select value={data.app_id} onValueChange={(val) => setData('app_id', val)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {apps.map(app => (
                                            <SelectItem key={app.id} value={app.id.toString()}>{app.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.app_id && <p className="text-xs text-rose-500">{errors.app_id}</p>}
                            </div>

                            <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-50 dark:bg-black/20 border border-sidebar-border">
                                <div className="space-y-0.5">
                                    <Label>Active Status</Label>
                                    <p className="text-xs text-muted-foreground">Toggle this channel's availability for the routing engine.</p>
                                </div>
                                <Switch checked={data.is_active} onCheckedChange={(val) => setData('is_active', val)} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-sidebar-border shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-indigo-600 font-bold uppercase text-[10px] tracking-wider">Provider Credentials</CardTitle>
                            <CardDescription>Update your API keys and tokens for {channel.type.toUpperCase()}.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {channel.type === 'slack' && (
                                <div className="grid gap-2">
                                    <Label>Webhook URL</Label>
                                    <Input value={data.config_encrypted.webhook_url || ''} placeholder="https://hooks.slack.com/services/..." onChange={e => handleConfigChange('webhook_url', e.target.value)} />
                                </div>
                            )}

                            {channel.type === 'email' && (
                                <>
                                    <div className="grid gap-2">
                                        <Label>SendGrid API Key</Label>
                                        <Input type="password" value={data.config_encrypted.api_key || ''} onChange={e => handleConfigChange('api_key', e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>From Email</Label>
                                        <Input value={data.config_encrypted.from_email || ''} onChange={e => handleConfigChange('from_email', e.target.value)} />
                                    </div>
                                </>
                            )}

                            {channel.type === 'sms' && (
                                <>
                                    <div className="grid gap-2">
                                        <Label>Twilio Account SID</Label>
                                        <Input value={data.config_encrypted.sid || ''} onChange={e => handleConfigChange('sid', e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Twilio Auth Token</Label>
                                        <Input type="password" value={data.config_encrypted.token || ''} onChange={e => handleConfigChange('token', e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>From Number</Label>
                                        <Input value={data.config_encrypted.from_number || ''} onChange={e => handleConfigChange('from_number', e.target.value)} />
                                    </div>
                                </>
                            )}
                            
                            <div className="flex items-start gap-2 p-3 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50">
                                <ShieldCheck className="h-4 w-4 text-indigo-500 mt-1 shrink-0" />
                                <p className="text-[10px] text-indigo-700 dark:text-indigo-400 leading-relaxed italic">
                                    Credentials are encrypted before being stored. If you update them, the old values will be permanently overwritten.
                                </p>
                            </div>
                            {errors.config_encrypted && <p className="text-xs text-rose-500">{errors.config_encrypted}</p>}
                        </CardContent>
                    </Card>

                    <Button type="submit" disabled={processing} className="w-full bg-indigo-600 hover:bg-indigo-700 h-11 shadow-lg shadow-indigo-500/20">
                         {processing ? 'Saving Changes...' : 'Update Channel Configuration'}
                    </Button>
                </form>
            </div>
        </>
    );
}

ChannelEdit.layout = (page: any) => ({
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Channels', href: '/channels' },
        { title: 'Edit', href: '#' },
    ],
    children: page,
});
