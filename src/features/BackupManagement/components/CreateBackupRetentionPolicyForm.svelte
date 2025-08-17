<script>
	import fetchTenants from '../../TenantManagement/services/fetchTenants';
	import { writable, get } from 'svelte/store';
	let tenantList = writable([]);
	let collectionList = writable([]);
	let formData = writable({
		tenantId: '',
		collectionNames: [],
		backupRetentionPeriod: 0
	});
</script>
