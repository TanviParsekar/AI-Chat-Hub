import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { modelsApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import type { Model } from '@/types';

export default function Models() {
  const [models, setModels] = useState<Model[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingModel, setEditingModel] = useState<Model | null>(null);
  const [formData, setFormData] = useState<Omit<Model, '_id'>>({
    name: '',
    description: '',
    apiEndpoint: '',
    status: 'active',
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      const response = await modelsApi.getAll();
      setModels(response.data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch models',
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingModel?._id) {
        await modelsApi.update(editingModel._id, formData);
        toast({ title: 'Success', description: 'Model updated successfully' });
      } else {
        await modelsApi.create(formData);
        toast({ title: 'Success', description: 'Model created successfully' });
      }
      
      fetchModels();
      closeDialog();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save model',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this model?')) return;
    
    try {
      await modelsApi.delete(id);
      toast({ title: 'Success', description: 'Model deleted successfully' });
      fetchModels();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete model',
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (model: Model) => {
    setEditingModel(model);
    setFormData({
      name: model.name,
      description: model.description,
      apiEndpoint: model.apiEndpoint,
      status: model.status,
    });
    setIsDialogOpen(true);
  };

  const toggleStatus = async (model: Model) => {
    try {
      const newStatus = model.status === 'active' ? 'inactive' : 'active';
      await modelsApi.update(model._id!, { status: newStatus });
      toast({ title: 'Success', description: `Model ${newStatus}` });
      fetchModels();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update status',
        variant: 'destructive',
      });
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingModel(null);
    setFormData({
      name: '',
      description: '',
      apiEndpoint: '',
      status: 'active',
    });
  };

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">AI Models</h1>
            <p className="text-muted-foreground mt-1">Manage your AI models</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingModel(null)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Model
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingModel ? 'Edit Model' : 'Create New Model'}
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
                    placeholder="e.g., GPT-4"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the model..."
                  />
                </div>
                
                <div>
                  <Label htmlFor="apiEndpoint">API Endpoint *</Label>
                  <Input
                    id="apiEndpoint"
                    value={formData.apiEndpoint}
                    onChange={(e) => setFormData({ ...formData, apiEndpoint: e.target.value })}
                    required
                    placeholder="https://api.example.com/v1/chat"
                  />
                </div>
                
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: 'active' | 'inactive') =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={closeDialog}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingModel ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4">
          {models.map((model) => (
            <div key={model._id} className="bg-card border border-border rounded-lg p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold">{model.name}</h3>
                    <Badge
                      variant={model.status === 'active' ? 'default' : 'secondary'}
                      className="cursor-pointer"
                      onClick={() => toggleStatus(model)}
                    >
                      {model.status}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground mb-2">{model.description}</p>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium">Endpoint:</span> {model.apiEndpoint}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleEdit(model)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleDelete(model._id!)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          
          {models.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p>No models found. Create your first model to get started.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
