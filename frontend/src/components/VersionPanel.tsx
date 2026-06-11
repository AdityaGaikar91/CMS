

export type VersionMeta = {
  id: string;
  versionNumber: number;
  createdAt: string;
  author: { name: string };
};

type Props = {
  versions: VersionMeta[];
  selectedLeftId: string | null;
  selectedRightId: string | null;
  onSelectLeft: (id: string) => void;
  onSelectRight: (id: string) => void;
  onClearCompare: () => void;
};

export default function VersionPanel({ 
  versions, 
  selectedLeftId, 
  selectedRightId, 
  onSelectLeft, 
  onSelectRight,
  onClearCompare 
}: Props) {
  return (
    <div className="w-80 bg-gray-50 border-r border-gray-200 h-screen overflow-y-auto flex flex-col">
      <div className="p-4 border-b border-gray-200 bg-white sticky top-0 z-10">
        <h2 className="text-lg font-bold text-gray-800">Version History</h2>
        {selectedRightId && (
          <button 
            onClick={onClearCompare}
            className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Exit Compare Mode
          </button>
        )}
        {!selectedRightId && (
          <p className="text-sm text-gray-500 mt-1">Select a second version to compare.</p>
        )}
      </div>

      <div className="flex-1 p-2 space-y-2">
        {versions.map(v => {
          const isLeft = selectedLeftId === v.id;
          const isRight = selectedRightId === v.id;
          const isSelected = isLeft || isRight;
          
          return (
            <div 
              key={v.id} 
              className={`p-3 rounded-lg border transition-colors cursor-pointer ${
                isSelected ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200 hover:border-blue-300'
              }`}
              onClick={() => {
                if (!selectedRightId && selectedLeftId !== v.id) {
                  // If not comparing, and we click a new one, start comparing
                  onSelectRight(v.id);
                } else if (isRight) {
                  // Clicking right again clears it
                  onClearCompare();
                } else {
                  // Switch base version
                  onSelectLeft(v.id);
                  onClearCompare();
                }
              }}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-semibold text-gray-800">Version {v.versionNumber}</span>
                {isLeft && <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">Viewing</span>}
                {isRight && <span className="text-xs font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded">Comparing</span>}
              </div>
              <div className="text-sm text-gray-600 mb-1">
                By {v.author?.name || 'Unknown'}
              </div>
              <div className="text-xs text-gray-400">
                {new Date(v.createdAt).toLocaleString()}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
