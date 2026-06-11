import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import client from '../api/client';
import VersionPanel from '../components/VersionPanel';
import type { VersionMeta } from '../components/VersionPanel';
import ReadOnlyVersionView from '../components/ReadOnlyVersionView';
import DiffView from '../components/DiffView';

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const [versions, setVersions] = useState<VersionMeta[]>([]);
  
  const [leftId, setLeftId] = useState<string | null>(null);
  const [rightId, setRightId] = useState<string | null>(null);
  
  const [leftContent, setLeftContent] = useState<any>(null);
  const [rightContent, setRightContent] = useState<any>(null);
  
  const [loading, setLoading] = useState(true);

  // Use a hardcoded post ID if none is provided in the URL for demo purposes.
  // We can fetch the complex typescript post we seeded!
  const targetPostId = id || '395b47d3-5e10-42af-a795-608801cd0cbd'; 

  useEffect(() => {
    async function load() {
      try {
        const res = await client.get(`/posts/${targetPostId}/versions`);
        setVersions(res.data);
        if (res.data.length > 0) {
          setLeftId(res.data[0].id);
        }
      } catch (err) {
        console.error('Failed to load versions', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [targetPostId]);

  useEffect(() => {
    async function fetchLeft() {
      if (!leftId) return;
      try {
        const res = await client.get(`/posts/${targetPostId}/versions/${leftId}`);
        setLeftContent(res.data.content);
      } catch (err) {
        console.error(err);
      }
    }
    fetchLeft();
  }, [leftId, targetPostId]);

  useEffect(() => {
    async function fetchRight() {
      if (!rightId) {
        setRightContent(null);
        return;
      }
      try {
        const res = await client.get(`/posts/${targetPostId}/versions/${rightId}`);
        setRightContent(res.data.content);
      } catch (err) {
        console.error(err);
      }
    }
    fetchRight();
  }, [rightId, targetPostId]);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading version history...</div>;

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      <VersionPanel 
        versions={versions}
        selectedLeftId={leftId}
        selectedRightId={rightId}
        onSelectLeft={(id) => setLeftId(id)}
        onSelectRight={(id) => setRightId(id)}
        onClearCompare={() => setRightId(null)}
      />
      
      <div className="flex-1 overflow-y-auto p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          {rightId ? 'Comparing Versions' : 'Viewing Version'}
        </h1>
        
        {rightId && leftContent && rightContent ? (
          <DiffView 
            oldContent={
              versions.findIndex(v => v.id === leftId) > versions.findIndex(v => v.id === rightId) 
                ? leftContent : rightContent
            }
            newContent={
              versions.findIndex(v => v.id === leftId) > versions.findIndex(v => v.id === rightId) 
                ? rightContent : leftContent
            }
          />
        ) : leftContent ? (
          <div className="max-w-4xl">
             <ReadOnlyVersionView content={leftContent} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
