function CashEntry(props) {
  const { selectedBook, accounts, onClose } = props;
  const [date, setDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = React.useState(new Date().toTimeString().slice(0, 5));
  const [amount, setAmount] = React.useState('');
  const [remarks, setRemarks] = React.useState('');
  const [categoryId, setCategoryId] = React.useState('');
  const [accountNature, setAccountNature] = React.useState('cash');
  const [accountId, setAccountId] = React.useState('');
  const [categories, setCategories] = React.useState([]);
  const [showCategoryModal, setShowCategoryModal] = React.useState(false);
  const [newCategoryName, setNewCategoryName] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (selectedBook) {
      loadCategories();
    }
  }, [selectedBook]);

  React.useEffect(() => {
    // Reset account when nature changes
    setAccountId('');
  }, [accountNature]);

  const loadCategories = async () => {
    try {
      const result = await window.electronAPI.invoke('get-categories', selectedBook);
      if (result.success) {
        setCategories(result.categories);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      alert('Category name is required');
      return;
    }
    try {
      const result = await window.electronAPI.invoke('create-category', {
        bookId: selectedBook,
        name: newCategoryName
      });
      if (result.success) {
        setCategories([...categories, result.category]);
        setCategoryId(result.category.id);
        setNewCategoryName('');
        setShowCategoryModal(false);
      } else {
        alert('Error: ' + result.error);
      }
    } catch (error) {
      console.error('Error creating category:', error);
      alert('Error creating category: ' + error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBook) {
      alert('Please select a book first');
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    if (!accountId) {
      alert('Please select an account');
      return;
    }

    setLoading(true);
    try {
      const result = await window.electronAPI.invoke('create-transaction', {
        bookId: selectedBook,
        type: 'in',
        date,
        time,
        amount: parseFloat(amount),
        remarks: remarks.trim() || null,
        categoryId: categoryId || null,
        accountNature,
        accountId
      });

      if (result.success) {
        alert('Cash entry added successfully!');
        onClose();
        if (props.onSuccess) props.onSuccess();
      } else {
        alert('Error: ' + result.error);
      }
    } catch (error) {
      console.error('Error creating transaction:', error);
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredAccounts = accounts.filter(acc => acc.nature === accountNature);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Cash Entry</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Time</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Amount *</label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Remarks</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              rows="3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Category (Optional)</label>
            <div className="flex space-x-2">
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex-1 border px-3 py-2 rounded"
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowCategoryModal(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                New
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Account Nature *</label>
            <select
              value={accountNature}
              onChange={(e) => setAccountNature(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              required
            >
              <option value="cash">Cash</option>
              <option value="bank">Bank</option>
              <option value="expenses">Expenses</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">Select the account that received the money</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Account *</label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              required
            >
              <option value="">Select Account</option>
              {filteredAccounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
            {filteredAccounts.length === 0 && (
              <p className="text-sm text-red-500 mt-1">No accounts available for this nature. Please create one in Accounts page.</p>
            )}
          </div>

          <div className="flex space-x-2 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>

        {showCategoryModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm">
              <h3 className="text-xl font-bold mb-4">Create New Category</h3>
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Category name"
                className="w-full border px-3 py-2 rounded mb-4"
                onKeyPress={(e) => e.key === 'Enter' && handleCreateCategory()}
              />
              <div className="flex space-x-2">
                <button
                  onClick={handleCreateCategory}
                  className="flex-1 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  Create
                </button>
                <button
                  onClick={() => {
                    setShowCategoryModal(false);
                    setNewCategoryName('');
                  }}
                  className="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
