import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { pluginsApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import type { Plugin } from '@/types';

export default function Plugins() {
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlugin, setEditingPlugin] = useState<Plugin | null>(null);
  const [formData, setFormData] = useState<Omit<Plugin, '_id'>>({
    name: '',
    description: '',
    version: '',
    enabled: true,
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchPlugins();
  }, []);

  const fetchPlugins = async () => {
    try {
      const response = await pluginsApi.getAll();
      setPlugins(response.data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch plugins',
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingPlugin?._id) {
        await pluginsApi.update(editingPlugin._id, formData);
        toast({ title: 'Success', description: 'Plugin updated successfully' });
      } else {
        await pluginsApi.create(formData);
        toast({ title: 'Success', description: 'Plugin created successfully' });
      }
      
      fetchPlugins();
      closeDialog();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save plugin',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this plugin?')) return;
    
    try {
      await pluginsApi.delete(id);
      toast({ title: 'Success', description: 'Plugin deleted successfully' });
      fetchPlugins();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete plugin',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (plugin: Plugin) => {
    setEditingPlugin(plugin);
    setFormData({
      name: plugin.name,
      description: plugin.description,
      version: plugin.version,
      enabled: plugin.enabled,
    });
    setIsDialogOpen(true);
  };

  const toggleEnabled = async (plugin: Plugin) => {
    try {
      await pluginsApi.update(plugin._id!, { enabled: !plugin.enabled });
      toast({ 
        title: 'Success', 
        description: `Plugin ${!plugin.enabled ? 'enabled' : 'disabled'}` 
      });
      fetchPlugins();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update plugin',
        variant: 'destructive',
      });
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingPlugin(null);
    setFormData({
      name: '',
      description: '',
      version: '',
      enabled: true,
    });
  };

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Plugins</h1>
            <p className="text-muted-foreground mt-1">Manage your chat plugins</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingPlugin(null)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Plugin
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingPlugin ? 'Edit Plugin' : 'Create New Plugin'}
                </DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="e.g., Web Search"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the plugin..."
                  />
                </div>
                
                <div>
                  <Label htmlFor="version">Version *</Label>
                  <Input
                    id="version"
                    value={formData.version}
                    onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                    required
                    placeholder="e.g., 1.0.0"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label htmlFor="enabled">Enabled</Label>
                  <Switch
                    id="enabled"
                    checked={formData.enabled}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, enabled: checked })
                    }
                  />
                </div>
                
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={closeDialog}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingPlugin ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4">
          {plugins.map((plugin) => (
            <div key={plugin._id} className="bg-card border border-border rounded-lg p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold">{plugin.name}</h3>
                    <Badge variant={plugin.enabled ? 'default' : 'secondary'}>
                      v{plugin.version}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground">{plugin.description}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {plugin.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                    <Switch
                      checked={plugin.enabled}
                      onCheckedChange={() => toggleEnabled(plugin)}
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleEdit(plugin)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleDelete(plugin._id!)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          
          {plugins.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p>No plugins found. Create your first plugin to get started.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
